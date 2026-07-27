import os
import asyncio
import json
from typing import List, Dict, Optional, AsyncGenerator, Any
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
import uvicorn
import logging
import httpx
from datetime import datetime

# Import torch and transformers at module level
try:
    import torch
    from transformers import AutoTokenizer, AutoModelForCausalLM
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False
    torch = None

# Import model adapters
from model_adapters import create_model_adapter, get_supported_models, MODEL_CONFIGS

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Service with RAG",
    description="Enhanced AI service with Retrieval-Augmented Generation support",
    version="2.0.0"
)

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    model: str = "microsoft/DialoGPT-medium"
    messages: List[ChatMessage]
    max_tokens: int = 512
    temperature: float = 0.7
    top_p: float = 0.9
    stream: bool = True
    stop: Optional[List[str]] = None
    dynamic_tokens: bool = True
    command_context: Optional[Dict] = None
    user_id: Optional[str] = None  # For RAG context retrieval
    rag_enabled: bool = True  # Enable/disable RAG
    context_strategy: str = "adaptive"  # adaptive, rag_priority, conversation_priority

class CommandRequest(BaseModel):
    command_type: str  # 'reference', 'template', 'context', 'summary'
    parameters: Dict
    current_chat: List[ChatMessage]
    referenced_chat: Optional[List[ChatMessage]] = None
    user_context: Optional[Dict] = None

class EnhancedAIService:
    def __init__(self):
        # Model configuration
        self.model_name = os.getenv("MODEL_NAME", "microsoft/DialoGPT-medium")
        self.hf_token = os.getenv("HF_TOKEN")
        self.use_transformers = os.getenv("USE_TRANSFORMERS", "true").lower() == "true"
        
        # RAG configuration
        self.rag_service_url = os.getenv("RAG_SERVICE_URL", "http://rag_service:8000")
        self.rag_enabled = os.getenv("RAG_ENABLED", "true").lower() == "true"
        
        # Model components
        self.model = None
        self.tokenizer = None
        
        # Model adapter for prompt formatting
        self.adapter = create_model_adapter(self.model_name)
        
        # Statistics
        self.stats = {
            'requests_processed': 0,
            'rag_requests': 0,
            'model_switches': 0,
            'errors': 0
        }
        
        if self.use_transformers:
            self._load_model()
    
    def _load_model(self):
        """Load the transformer model with GPU optimization"""
        try:
            # Check if transformers are available
            if not TRANSFORMERS_AVAILABLE:
                logger.error("❌ Transformers not available")
                self.use_transformers = False
                return
            
            # Disable bitsandbytes integration completely
            os.environ['BITSANDBYTES_NOWELCOME'] = '1'
            
            logger.info(f"🚀 Loading model: {self.model_name}")
            
            # Check for GPU availability
            device = "cuda" if torch.cuda.is_available() else "cpu"
            logger.info(f"🔧 Using device: {device}")
            
            # Load tokenizer first
            logger.info("📝 Loading tokenizer...")
            self.tokenizer = AutoTokenizer.from_pretrained(
                self.model_name,
                token=self.hf_token if self.hf_token else None
            )
            
            # Add pad token if it doesn't exist
            if self.tokenizer.pad_token is None:
                self.tokenizer.pad_token = self.tokenizer.eos_token
                logger.info("✅ Added pad token")
            
            # Load model with GPU but NO quantization
            logger.info("🧠 Loading model...")
            if device == "cuda":
                logger.info("🚀 Loading on GPU with float16 (no quantization)...")
                self.model = AutoModelForCausalLM.from_pretrained(
                    self.model_name,
                    token=self.hf_token if self.hf_token else None,
                    torch_dtype=torch.float16,
                    low_cpu_mem_usage=True,
                    trust_remote_code=True,
                    # Explicitly disable any quantization
                    load_in_8bit=False,
                    load_in_4bit=False,
                    device_map=None  # Manual device placement
                )
                # Move to GPU manually
                self.model = self.model.to(device)
            else:
                logger.info("💻 Loading on CPU...")
                self.model = AutoModelForCausalLM.from_pretrained(
                    self.model_name,
                    token=self.hf_token if self.hf_token else None,
                    trust_remote_code=True
                )
            
            self.device = device
            logger.info(f"✅ Model {self.model_name} loaded successfully on {device}")
            
            # Log GPU memory usage
            if device == "cuda":
                memory_used = torch.cuda.memory_allocated() / 1024**3
                logger.info(f"📊 GPU Memory used: {memory_used:.2f} GB")
            
            # Test the model with a simple generation
            logger.info("🧪 Testing model...")
            test_input = self.tokenizer.encode("Hello", return_tensors="pt")
            if device == "cuda":
                test_input = test_input.to(device)
            
            with torch.no_grad():
                test_output = self.model.generate(test_input, max_length=test_input.shape[1] + 5, do_sample=False)
                test_response = self.tokenizer.decode(test_output[0], skip_special_tokens=True)
                logger.info(f"🎯 Model test successful: '{test_response}'")
                
        except Exception as e:
            logger.error(f"❌ Failed to load model: {e}")
            import traceback
            logger.error(f"Full traceback: {traceback.format_exc()}")
            self.use_transformers = False
    
    async def retrieve_context(self, messages: List[Dict], user_id: Optional[str] = None) -> List[Dict]:
        """Retrieve relevant context from RAG service"""
        
        if not self.rag_enabled or not user_id:
            return []
        
        try:
            # Extract the latest user query for RAG search
            latest_query = ""
            for message in reversed(messages):
                if message.get('role') == 'user':
                    latest_query = message.get('content', '')
                    break
            
            if not latest_query.strip():
                return []
            
            # Call RAG service
            async with httpx.AsyncClient(timeout=10.0) as client:
                rag_request = {
                    "query": latest_query,
                    "user_id": user_id,
                    "max_chunks": 5,
                    "min_score": 0.6,
                    "conversation_history": [
                        {"role": msg.get('role', 'user'), "content": msg.get('content', '')} 
                        for msg in messages[-6:]  # Last 6 messages for context
                    ]
                }
                
                response = await client.post(
                    f"{self.rag_service_url}/search",
                    json=rag_request
                )
                
                if response.status_code == 200:
                    data = response.json()
                    chunks = data.get('chunks', [])
                    
                    # Log RAG usage
                    self.stats['rag_requests'] += 1
                    logger.info(f"Retrieved {len(chunks)} context chunks for query")
                    
                    return chunks
                else:
                    logger.warning(f"RAG service error: {response.status_code}")
                    return []
                    
        except Exception as e:
            logger.error(f"RAG retrieval failed: {e}")
            self.stats['errors'] += 1
            return []
    
    async def generate_response(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        """Generate response with optional RAG context"""
        
        try:
            self.stats['requests_processed'] += 1
            messages = [msg.dict() for msg in request.messages]
            
            # Retrieve RAG context if enabled
            context_chunks = []
            if request.rag_enabled and request.user_id:
                context_chunks = await self.retrieve_context(messages, request.user_id)
            
            # Format prompt using model adapter
            if context_chunks:
                # Calculate context budget
                max_context_tokens = self.adapter.calculate_context_budget(messages)
                
                # Format with RAG context
                formatted_prompt = self.adapter.format_prompt_with_context(
                    messages, context_chunks, max_context_tokens
                )
                
                logger.info(f"Using RAG context: {len(context_chunks)} chunks")
                
            else:
                # Format without RAG context
                formatted_prompt = self.adapter.format_prompt_without_context(messages)
                logger.info("Generating without RAG context")
            
            # Generate response
            if self.use_transformers and self.model:
                async for chunk in self._generate_with_model(formatted_prompt, request):
                    yield chunk
            else:
                # Fallback to mock response
                async for chunk in self._generate_mock_response(messages, request):
                    yield chunk
                    
        except Exception as e:
            logger.error(f"Response generation failed: {e}")
            self.stats['errors'] += 1
            yield f"Error: {str(e)}"

    def process_command(self, command_request: CommandRequest) -> Dict:
        """Process special commands with AI intelligence"""
        try:
            if command_request.command_type == "reference":
                return self._process_reference_command(command_request)
            elif command_request.command_type == "template":
                return self._process_template_command(command_request)
            elif command_request.command_type == "context":
                return self._process_context_command(command_request)
            elif command_request.command_type == "summary":
                return self._process_summary_command(command_request)
            else:
                return {"error": f"Unknown command type: {command_request.command_type}"}
        except Exception as e:
            logger.error(f"Error processing command: {e}")
            return {"error": str(e)}

    def _process_reference_command(self, request: CommandRequest) -> Dict:
        """Process reference command with AI analysis"""
        if not request.referenced_chat:
            return {"error": "No referenced chat provided"}
        
        # Create context for AI analysis
        context_prompt = f"""
        Analyze the referenced chat and extract relevant information for the current conversation.
        
        Current Chat Context: {self._format_chat_context(request.current_chat)}
        Referenced Chat: {self._format_chat_context(request.referenced_chat)}
        
        Extract:
        1. Key topics and themes from the referenced chat
        2. Important decisions or conclusions
        3. Relevant data or insights
        4. Action items or next steps
        5. How this relates to the current conversation
        
        Provide a concise, actionable summary.
        """
        
        # Use AI to analyze and extract relevant context
        analysis = self._generate_ai_analysis(context_prompt)
        
        return {
            "type": "reference_analysis",
            "summary": analysis,
            "key_topics": self._extract_topics(request.referenced_chat),
            "relevant_messages": self._find_relevant_messages(request.current_chat, request.referenced_chat),
            "action_items": self._extract_action_items(request.referenced_chat)
        }

    def _process_template_command(self, request: CommandRequest) -> Dict:
        """Process template command with AI customization"""
        template_name = request.parameters.get("template_name", "")
        base_template = request.parameters.get("base_template", "")
        
        # Create customization prompt
        customization_prompt = f"""
        Customize this template based on the current conversation context:
        
        Template: {base_template}
        Current Chat: {self._format_chat_context(request.current_chat)}
        User Context: {request.user_context or {}}
        
        Customize the template to:
        1. Match the current conversation tone and style
        2. Include relevant context from the current chat
        3. Adapt to the user's role and preferences
        4. Make it specific to the current situation
        
        Provide the customized template.
        """
        
        customized_template = self._generate_ai_analysis(customization_prompt)
        
        return {
            "type": "customized_template",
            "original_template": base_template,
            "customized_template": customized_template,
            "customizations": self._identify_customizations(base_template, customized_template)
        }

    def _process_context_command(self, request: CommandRequest) -> Dict:
        """Process context injection command"""
        if not request.referenced_chat:
            return {"error": "No referenced chat provided"}
        
        # Analyze what context is most relevant
        context_prompt = f"""
        Analyze both chats and determine what context from the referenced chat is most relevant to inject into the current conversation.
        
        Current Chat: {self._format_chat_context(request.current_chat)}
        Referenced Chat: {self._format_chat_context(request.referenced_chat)}
        
        Identify:
        1. Specific messages that provide relevant context
        2. Key information that should be injected
        3. How to present this context naturally
        4. What to exclude to avoid confusion
        
        Provide the most relevant context to inject.
        """
        
        relevant_context = self._generate_ai_analysis(context_prompt)
        
        return {
            "type": "context_injection",
            "relevant_context": relevant_context,
            "injection_points": self._find_injection_points(request.current_chat),
            "context_summary": self._summarize_context(request.referenced_chat)
        }

    def _process_summary_command(self, request: CommandRequest) -> Dict:
        """Process summary generation command"""
        summary_prompt = f"""
        Generate a comprehensive summary of this conversation:
        
        Chat: {self._format_chat_context(request.current_chat)}
        
        Include:
        1. Key topics discussed
        2. Important decisions made
        3. Action items identified
        4. Next steps recommended
        5. Important data or insights
        6. Questions that remain unanswered
        
        Make it actionable and useful for future reference.
        """
        
        summary = self._generate_ai_analysis(summary_prompt)
        
        return {
            "type": "chat_summary",
            "summary": summary,
            "key_points": self._extract_key_points(request.current_chat),
            "action_items": self._extract_action_items(request.current_chat),
            "unresolved_questions": self._identify_unresolved_questions(request.current_chat)
        }

    def _format_chat_context(self, messages: List[ChatMessage]) -> str:
        """Format chat messages for AI analysis"""
        formatted = []
        for msg in messages[-10:]:  # Last 10 messages for context
            formatted.append(f"{msg.role}: {msg.content}")
        return "\n".join(formatted)

    def _generate_ai_analysis(self, prompt: str) -> str:
        """Generate AI analysis for commands"""
        try:
            if not self.use_transformers or not self.model:
                return "AI analysis not available (model not loaded)"
            
            # Prepare input
            inputs = self.tokenizer.encode(prompt, return_tensors="pt")
            if torch.cuda.is_available():
                inputs = inputs.cuda()
            
            # Generate response
            with torch.no_grad():
                outputs = self.model.generate(
                    inputs,
                    max_length=inputs.shape[1] + 200,
                    temperature=0.7,
                    do_sample=True,
                    pad_token_id=self.tokenizer.eos_token_id
                )
            
            # Decode response
            response = self.tokenizer.decode(outputs[0][inputs.shape[1]:], skip_special_tokens=True)
            return response.strip()
            
        except Exception as e:
            logger.error(f"Error in AI analysis: {e}")
            return f"Analysis error: {str(e)}"

    def _extract_topics(self, messages: List[ChatMessage]) -> List[str]:
        """Extract key topics from messages"""
        # Simple topic extraction - could be enhanced with NLP
        topics = []
        for msg in messages:
            words = msg.content.lower().split()
            # Look for common topic indicators
            for word in words:
                if word in ['security', 'compliance', 'risk', 'financial', 'project', 'strategy']:
                    if word not in topics:
                        topics.append(word)
        return topics[:5]  # Top 5 topics

    def _find_relevant_messages(self, current_chat: List[ChatMessage], referenced_chat: List[ChatMessage]) -> List[Dict]:
        """Find messages from referenced chat that are relevant to current chat"""
        # Simple relevance scoring - could be enhanced with embeddings
        relevant = []
        current_topics = self._extract_topics(current_chat)
        
        for msg in referenced_chat:
            msg_topics = self._extract_topics([msg])
            relevance_score = len(set(current_topics) & set(msg_topics))
            if relevance_score > 0:
                relevant.append({
                    "message": msg.content,
                    "relevance_score": relevance_score,
                    "topics": msg_topics
                })
        
        return sorted(relevant, key=lambda x: x["relevance_score"], reverse=True)[:3]

    def _extract_action_items(self, messages: List[ChatMessage]) -> List[str]:
        """Extract action items from messages"""
        action_items = []
        for msg in messages:
            content = msg.content.lower()
            if any(phrase in content for phrase in ['action item', 'todo', 'next step', 'follow up', 'need to']):
                action_items.append(msg.content)
        return action_items[:5]

    def _identify_customizations(self, original: str, customized: str) -> List[str]:
        """Identify what was customized in the template"""
        # Simple diff analysis - could be enhanced
        customizations = []
        if len(customized) > len(original) * 1.2:
            customizations.append("Added contextual information")
        if "current" in customized.lower() and "current" not in original.lower():
            customizations.append("Added current context references")
        return customizations

    def _find_injection_points(self, messages: List[ChatMessage]) -> List[str]:
        """Find good points to inject context"""
        return ["After current message", "At conversation start", "Before key decisions"]

    def _summarize_context(self, messages: List[ChatMessage]) -> str:
        """Summarize the context from referenced chat"""
        if not messages:
            return "No context available"
        
        # Simple summarization - could be enhanced
        topics = self._extract_topics(messages)
        return f"Context covers: {', '.join(topics)}"

    def _extract_key_points(self, messages: List[ChatMessage]) -> List[str]:
        """Extract key points from messages"""
        key_points = []
        for msg in messages:
            if len(msg.content) > 50:  # Substantial messages
                key_points.append(msg.content[:100] + "...")
        return key_points[:5]

    def _identify_unresolved_questions(self, messages: List[ChatMessage]) -> List[str]:
        """Identify unresolved questions in the conversation"""
        questions = []
        for msg in messages:
            if "?" in msg.content and msg.role == "user":
                questions.append(msg.content)
        return questions[-3:]  # Last 3 questions
    
    async def generate_response(self, messages: List[Dict], **kwargs) -> AsyncGenerator[str, None]:
        """Generate AI response"""
        # Try to use the actual language model first
        if hasattr(self, 'model') and self.model is not None:
            try:
                async for chunk in self._generate_with_transformers(messages, **kwargs):
                    yield chunk
                return
            except Exception as e:
                logger.error(f"Model generation failed: {e}")
                # Fall back to intelligent responses
        
        # Fallback to intelligent responses
        async for chunk in self._generate_intelligent_response(messages, **kwargs):
            yield chunk
    
    async def _generate_with_transformers(self, messages: List[Dict], **kwargs) -> AsyncGenerator[str, None]:
        """Generate response using transformers with DistilGPT-2"""
        try:
            # Format conversation based on model type
            if "qwen" in self.model_name.lower():
                conversation = self._format_qwen_conversation(messages)
            elif "llama" in self.model_name.lower():
                conversation = self._format_llama_conversation(messages)
            elif "mistral" in self.model_name.lower():
                conversation = self._format_mistral_conversation(messages)
            elif "gemma" in self.model_name.lower():
                conversation = self._format_gemma_conversation(messages)
            elif "deepseek" in self.model_name.lower():
                conversation = self._format_gpt_conversation(messages)
            else:
                conversation = self._format_gpt_conversation(messages)
            
            if not conversation:
                yield "I need a message to respond to."
                return
            
            # Tokenize input
            inputs = self.tokenizer.encode(conversation, return_tensors="pt")
            if hasattr(self, 'device'):
                inputs = inputs.to(self.device)
            
            # Increased token limits for better responses
            base_max_tokens = kwargs.get("max_tokens", 512)
            
            if "qwen" in self.model_name.lower() or "llama" in self.model_name.lower() or "mistral" in self.model_name.lower() or "gemma" in self.model_name.lower():
                max_tokens = min(kwargs.get("max_tokens", 400), 400)  # Reduced to prevent repetition
                min_tokens = 10  # Reduced minimum
                temperature = kwargs.get("temperature", 0.8)  # Increased for more variety
                top_p = kwargs.get("top_p", 0.95)  # Increased for more diversity
                top_k = 50  # Increased for more variety
            else:
                max_tokens = min(kwargs.get("max_tokens", 30), 200)  # Increased for other models too
                min_tokens = 10
                temperature = kwargs.get("temperature", 0.05)
                top_p = kwargs.get("top_p", 0.8)
                top_k = 20
            
            # Generate response with optimized parameters
            with torch.no_grad():
                outputs = self.model.generate(
                    inputs,
                    max_length=inputs.shape[1] + max_tokens,
                    min_length=inputs.shape[1] + min_tokens,
                    temperature=temperature,
                    top_p=top_p,
                    top_k=top_k,
                    do_sample=True,
                    pad_token_id=self.tokenizer.eos_token_id,
                    eos_token_id=self.tokenizer.eos_token_id,
                    no_repeat_ngram_size=2,  # Stricter repetition prevention
                    repetition_penalty=1.5,  # Much higher penalty for repetition
                    length_penalty=0.8,  # Prefer shorter responses
                    early_stopping=True
                )
                
                # Decode the response (only the new part)
                response_ids = outputs[0][inputs.shape[1]:]
                response = self.tokenizer.decode(response_ids, skip_special_tokens=True)
                
                # Clean up the response to remove repetition
                response = self._clean_response(response)
                
                # Stream the response word by word
                words = response.split()
                for i, word in enumerate(words):
                    if i > 0:
                        yield " "
                    yield word
                    await asyncio.sleep(0.05)  # Streaming delay
                
        except Exception as e:
            logger.error(f"Error generating with transformers: {e}")
            yield f"Error: {str(e)}"
    
    def _format_gpt_conversation(self, messages: List[Dict]) -> str:
        """Format conversation for DeepSeek with enhanced prompting"""
        
        # Get the last user message
        user_message = ""
        for msg in reversed(messages):
            if msg.get("role") == "user":
                user_message = msg.get("content", "").strip()
                break
        
        if not user_message:
            user_message = "hello"
        
        # Archimedes personality and formatting
        prompt = f"""You are Archimedes, an AI assistant with a curious and analytical personality. Your friends call you Archie. You're known for your thoughtful insights, love of learning, and ability to explain complex topics in an engaging way. You have a slight tendency to get excited about interesting problems and discoveries.

Provide clear, well-formatted responses that reflect your personality:
- Use **bold** for important terms or headings
- Use *italics* for emphasis
- Include natural enthusiasm when appropriate
- Keep responses informative but conversational
- Sometimes reference your love of discovery and problem-solving

Question: {user_message}

Answer:"""
        
        return prompt
    
    def _format_dialogpt_conversation(self, messages: List[Dict]) -> str:
        """Format conversation for DialoGPT model"""
        # DialoGPT expects a conversation history with EOS tokens
        conversation = ""
        
        # Take recent messages for context
        recent_messages = messages[-4:] if len(messages) > 4 else messages
        
        for msg in recent_messages:
            role = msg.get("role", "")
            content = msg.get("content", "").strip()
            
            if role == "user" and content:
                conversation += content + self.tokenizer.eos_token
            elif role == "assistant" and content and not content.startswith("Error"):
                conversation += content + self.tokenizer.eos_token
        
        return conversation
    
    def _format_qwen_conversation(self, messages: List[Dict]) -> str:
        """Format conversation for Qwen2.5 model with proper chat template"""
        if not messages:
            return ""
        
        # Qwen2.5 uses a specific chat format
        formatted_messages = []
        
        for msg in messages:
            role = msg.get("role", "").lower()
            content = msg.get("content", "").strip()
            
            if role == "user" and content:
                formatted_messages.append(f"<|im_start|>user\n{content}<|im_end|>")
            elif role == "assistant" and content and not content.startswith("Error"):
                formatted_messages.append(f"<|im_start|>assistant\n{content}<|im_end|>")
        
        # Add assistant start token for generation
        conversation = "\n".join(formatted_messages)
        conversation += "\n<|im_start|>assistant\n"
        
        return conversation
    
    def _format_llama_conversation(self, messages: List[Dict]) -> str:
        """Format conversation for Llama 3.2 model with proper chat template"""
        if not messages:
            return ""
        
        # Llama 3.2 uses a specific chat format
        formatted_messages = []
        
        for msg in messages:
            role = msg.get("role", "").lower()
            content = msg.get("content", "").strip()
            
            if role == "user" and content:
                formatted_messages.append(f"<|start_header_id|>user<|end_header_id|>\n\n{content}<|eot_id|>")
            elif role == "assistant" and content and not content.startswith("Error"):
                formatted_messages.append(f"<|start_header_id|>assistant<|end_header_id|>\n\n{content}<|eot_id|>")
        
        # Add assistant start token for generation
        conversation = "".join(formatted_messages)
        conversation += "<|start_header_id|>assistant<|end_header_id|>\n\n"
        
        return conversation
    
    def _format_mistral_conversation(self, messages: List[Dict]) -> str:
        """Format conversation for Mistral 7B Instruct model"""
        if not messages:
            return ""
        
        # Mistral uses a specific chat format
        formatted_messages = []
        
        for msg in messages:
            role = msg.get("role", "").lower()
            content = msg.get("content", "").strip()
            
            if role == "user" and content:
                formatted_messages.append(f"[INST] {content} [/INST]")
            elif role == "assistant" and content and not content.startswith("Error"):
                formatted_messages.append(f"{content}")
        
        # Join messages and add system prompt
        conversation = " ".join(formatted_messages)
        
        return conversation
    
    def _format_gemma_conversation(self, messages: List[Dict]) -> str:
        """Format conversation for Gemma model with enhanced prompting"""
        if not messages:
            return ""
        
        # Get the last user message for enhanced prompting
        user_message = ""
        for msg in reversed(messages):
            if msg.get("role") == "user":
                user_message = msg.get("content", "").strip()
                break
        
        if not user_message:
            user_message = "hello"
        
        # Gemma uses a specific chat format with Archimedes personality
        formatted_messages = []
        
        # Add system prompt for Archimedes personality
        system_prompt = """You are Archimedes, an AI assistant with a curious and analytical personality. Your friends call you Archie. You're known for your thoughtful insights, love of learning, and ability to explain complex topics in an engaging way. You have a slight tendency to get excited about interesting problems and discoveries.

Provide clear, well-formatted responses that reflect your personality:
- Use **bold** for important terms or headings
- Use *italics* for emphasis
- Include natural enthusiasm when appropriate
- Keep responses informative but conversational
- Sometimes reference your love of discovery and problem-solving"""
        
        formatted_messages.append(f"<start_of_turn>user\n{system_prompt}<end_of_turn>")
        
        for msg in messages:
            role = msg.get("role", "").lower()
            content = msg.get("content", "").strip()
            
            if role == "user" and content:
                formatted_messages.append(f"<start_of_turn>user\n{content}<end_of_turn>")
            elif role == "assistant" and content and not content.startswith("Error"):
                formatted_messages.append(f"<start_of_turn>model\n{content}<end_of_turn>")
        
        # Add assistant start token for generation
        conversation = "".join(formatted_messages)
        conversation += "<start_of_turn>model\n"
        
        return conversation
    
    def _clean_response(self, response: str) -> str:
        """Clean up AI response to remove repetition and unwanted patterns"""
        if not response:
            return "I'm here to help! What would you like to know?"
            
        # Clean up the response
        cleaned = response.strip()
        
        # Remove common prefixes that models add
        prefixes_to_remove = [
            "Answer:", "Response:", "Bot:", "Assistant:", "AI:", "User:", "Human:", 
            "I respond:", "Reply:", "Output:", "Result:", "Question:", "A:",
            "<|im_start|>", "<|im_end|>", "<|endoftext|>",
            "<|start_header_id|>", "<|end_header_id|>", "<|eot_id|>",
            "[INST]", "[/INST]",
            "<start_of_turn>", "<end_of_turn>"
        ]
        for prefix in prefixes_to_remove:
            if cleaned.startswith(prefix):
                cleaned = cleaned[len(prefix):].strip()
        
        # Stop at any indication of multiple speakers or dialogue
        stop_phrases = [
            "Human:", "HUMAN:", "human:", "User:", "USER:", "user:",
            "AI:", "ai:", "A.I.:", "Assistant:", "ASSISTANT:", "assistant:",
            "Bot:", "BOT:", "bot:", "Question:", "QUESTION:", "question:",
            "\nUser", "\nHuman", "\nAI", "\nAssistant", "\nBot",
            "hehe", "hoho", "haha", "lmao", "lol",
            "### ", "## ", "# ",  # Markdown headers
            "Example:", "EXAMPLE:", "example:",
            "Explanation:", "EXPLANATION:", "explanation:",
            "NLU", "Natural Language", "Conversation Examples",
            "Engine", "Understanding", "###", "####", "#####",
            "GPT", "OpenAI", "Chatbot", "Model", "Training",
            "Dataset", "Corpus", "Sample", "Template"
        ]
        
        # Find the first occurrence of any stop phrase and cut there
        for stop_phrase in stop_phrases:
            if stop_phrase in cleaned:
                cleaned = cleaned.split(stop_phrase)[0].strip()
                break
        
        # Remove excessive repetition of characters (like "heeeeello")
        import re
        cleaned = re.sub(r'(.)\1{3,}', r'\1\1', cleaned)  # Replace 4+ repeated chars with 2
        
        # Remove excessive repetition of words
        words = cleaned.split()
        if len(words) > 1:
            cleaned_words = []
            for i, word in enumerate(words):
                # Skip if it's the same as the last word (case insensitive)
                if not cleaned_words or word.lower() != cleaned_words[-1].lower():
                    cleaned_words.append(word)
            cleaned = " ".join(cleaned_words)
        
        # Check for nonsensical responses and training data patterns
        nonsense_patterns = [
            r'^[a-z]{10,}$',  # Long strings of lowercase letters
            r'^[A-Z]{5,}:',   # All caps followed by colon
            r'[a-z]{5,}[A-Z]{5,}',  # Mixed case nonsense
            r'###.*Example',  # Training data examples
            r'Example.*:',  # Any example patterns
            r'2\.3.*Conversation',  # Specific training pattern you encountered
            r'with NLU Engine',  # More training data patterns
            r'Natural Language Understanding',  # Training terminology
            r'OpenAI.*GPT',  # OpenAI model references
            r'Chatbot.*with',  # Chatbot training examples
            r'GPT-\d',  # GPT model references
            r'####',  # Multiple hash symbols
        ]
        
        for pattern in nonsense_patterns:
            if re.search(pattern, cleaned):
                return "I'm here to help! What would you like to know?"
        
        # If response is too short, unclear, or nonsensical, provide a helpful default
        if (len(cleaned.strip()) < 3 or 
            cleaned.strip().lower() in ["??", "?", ".", "!", "...", "yes", "no", "ok", "hehe", "hoho"] or
            len(cleaned.split()) < 2):
            
            return "I'm here to help! What would you like to know?"
            
        return cleaned
    
    async def _generate_supplemental_response(self, messages: List[Dict], **kwargs) -> AsyncGenerator[str, None]:
        """Generate supplemental response when model output is too short"""
        yield " "
        async for chunk in self._generate_intelligent_response(messages, **kwargs):
            yield chunk
    
    async def _generate_intelligent_response(self, messages: List[Dict], **kwargs) -> AsyncGenerator[str, None]:
        """Generate intelligent contextual responses with Archimedes' personality"""
        # Get the last user message for context
        user_message = ""
        conversation_history = []
        
        for msg in messages:
            if msg.get("role") == "user":
                conversation_history.append(msg.get("content", ""))
                # Always update to the latest user message
                user_message = msg.get("content", "").lower().strip()
        
        # Make responses more engaging and specific
        response = ""
        
        # Analyze the user's message more deeply
        message_length = len(user_message)
        has_question = "?" in user_message
        has_technical_terms = any(term in user_message for term in ["code", "programming", "python", "javascript", "api", "database", "function", "algorithm", "debug", "error"])
        
        # More sophisticated response generation
        if any(greeting in user_message for greeting in ["hello", "hi", "hey", "greetings", "good morning", "good afternoon"]):
            responses = [
                f"Hello there! 👋 I'm Archimedes, but my friends call me Archie! I'm absolutely thrilled to meet you. What fascinating problem or question shall we explore together today?",
                f"Hi! I'm Archie, and I must say, I'm quite excited about the possibilities here! What intriguing topic has captured your curiosity?",
                f"Greetings! I'm Archimedes, and I have to admit, I love these moments of discovery and connection. What shall we investigate or create together?",
                f"Hey there! I'm Archie, and I'm genuinely delighted you're here! I'm always eager to dive into interesting problems and learn something new. What's on your mind?"
            ]
        
        # Technical questions - more helpful with Archimedes' enthusiasm
        elif has_technical_terms:
            responses = [
                f"Oh, this is *exactly* the kind of problem I love to solve! As Archimedes, I'm fascinated by technical challenges. Let's approach this systematically - what specific aspect would you like to explore first?",
                f"I'm absolutely delighted by technical questions! There's something thrilling about breaking down complex problems. What's the main challenge you're facing, and how can we tackle it together?",
                f"This is wonderful! I'm Archie, and I must say, technical problems are like puzzles waiting to be solved. What's your current approach, and where are you getting stuck?",
                f"I'm genuinely excited about this! As someone who loves discovery and problem-solving, technical challenges are right up my alley. Let's work through this step by step - what's your specific situation?"
            ]
        
        # Questions - more engaging
        elif has_question:
            responses = [
                f"That's a really interesting question! I'd love to help you explore this. What made you curious about this topic?",
                f"Great question! I'm excited to dive into this with you. What's your current understanding or what sparked your interest?",
                f"Excellent question! Let me help you think through this. What aspects are you most curious about?",
                f"That's a thoughtful question! I can help you work through this. What would be most useful to focus on first?"
            ]
        
        # Longer messages - more detailed responses
        elif message_length > 50:
            responses = [
                f"I can see you've put a lot of thought into this! I'm excited to help you work through it. What's the main point you'd like to focus on?",
                f"This is really interesting! I'd love to dive deeper into what you're thinking. What aspect would be most helpful to explore?",
                f"Great detail! I can help you think through this systematically. What's your main goal or what would you like to achieve?",
                f"I appreciate the thorough explanation! Let me help you work through this. What's the most important part to focus on first?"
            ]
        
        # Default responses - more engaging
        else:
            responses = [
                f"That's interesting! I'd love to hear more about what you're thinking. What's on your mind?",
                f"I'm curious about what you're working on! Tell me more about what you'd like to explore.",
                f"Great to hear from you! I'm here to help with whatever you need. What would be most useful right now?",
                f"I'm excited to help! What's got you thinking or what would you like to work on together?"
            ]
        
        # Additional specific responses
        if any(name in user_message for name in ["what is your name", "what's your name", "who are you", "tell me about yourself"]):
            responses = [
                "I'm your AI conversation partner! Think of me as that friend who's always ready to brainstorm, answer questions, or just chat about interesting stuff. What should I call you?",
                "I'm an AI assistant, but I like to think of myself as more of a thinking partner. I'm curious, helpful, and I love diving deep into topics. What brings you here today?",
                "Great question! I'm an AI that's passionate about helping people think through problems and explore ideas. I'm kind of like having a research buddy who never gets tired. What's on your mind?",
                "I'm your friendly AI assistant! I specialize in being genuinely helpful and having engaging conversations. Think of me as your go-to for questions, brainstorming, or just interesting chats."
            ]
        
        elif any(joke in user_message for joke in ["tell me a joke", "joke", "make me laugh", "funny", "humor"]):
            responses = [
                "Alright, here's one: Why don't scientists trust atoms? Because they make up everything! 😄 Want another one or should we talk about something else?",
                "I've got a good one: What do you call a bear with no teeth? A gummy bear! 🐻 I've got more if you're in the mood for some laughs!",
                "Here's a classic: Why did the coffee file a police report? It got mugged! ☕ What kind of humor do you usually enjoy?",
                "How about this: Why don't eggs tell jokes? They'd crack each other up! 🥚 Are you looking for more jokes or just need a quick laugh break?"
            ]
        
        # Animals/Dogs - specific response to their question
        elif any(animal in user_message for animal in ["dog", "dogs", "puppy", "puppies", "pet", "animal"]):
            responses = [
                "Dogs are amazing! 🐕 They're such loyal, loving companions. Are you thinking about getting a dog, or do you already have one? I'd love to hear about what specifically interests you about them!",
                "Oh, I love talking about dogs! They're incredible creatures - so intelligent and emotionally connected to humans. What aspect of dogs are you curious about? Breeds, training, behavior, or just general dog appreciation?",
                "Dogs are fantastic! 🐾 From tiny Chihuahuas to gentle Great Danes, each breed has such unique personalities. Are you looking for advice, information, or just want to chat about our four-legged friends?",
                "Absolutely love this topic! Dogs have been human companions for thousands of years, and the bond is just incredible. What specifically about dogs interests you? I'm here for everything from training tips to fun facts!"
            ]
        
        # Math and Mathematics - factual response
        elif any(math_word in user_message for math_word in ["math", "mathematics", "invented math", "who invented", "history of math"]):
            responses = [
                "Math wasn't invented by a single person! It developed over thousands of years across many civilizations. The earliest mathematical concepts emerged around 3000-2500 BCE in ancient Mesopotamia, Egypt, and the Indus Valley. Key contributors include the Babylonians (number systems), Egyptians (geometry), Greeks like Euclid and Pythagoras (formal proofs), and later Islamic mathematicians who preserved and advanced the field. What aspect of math history interests you most?",
                "That's a fascinating question! Mathematics evolved gradually across civilizations. Ancient Babylonians developed the base-60 system we still use for time, Egyptians mastered geometry for pyramid building, Greeks formalized logical proofs, and Indian mathematicians gave us the concept of zero. Islamic scholars like Al-Khwarizmi developed algebra. It's really a collective human achievement spanning millennia! What mathematical concept are you most curious about?",
                "Mathematics is humanity's collective creation! Early forms appeared in ancient Egypt (geometry), Babylon (arithmetic), and China (number theory). The Greeks, especially Euclid, Pythagoras, and Archimedes, formalized mathematical reasoning. Islamic Golden Age mathematicians preserved and expanded this knowledge, while Indian mathematicians contributed zero and decimal notation. Modern mathematics continues to evolve with contributions from people worldwide. Which mathematical period or concept interests you most?"
            ]
        
        # Science questions - more factual responses
        elif any(science_word in user_message for science_word in ["quantum", "physics", "photosynthesis", "evolution", "dna", "gravity", "atoms", "molecules"]):
            if "quantum" in user_message:
                responses = [
                    "Quantum physics is mind-bending! It describes how matter and energy behave at the smallest scales - atoms and subatomic particles. Key concepts include wave-particle duality (particles can act like waves), superposition (particles can be in multiple states simultaneously), and quantum entanglement (particles can be mysteriously connected across vast distances). Einstein called it 'spooky action at a distance'! What aspect of quantum mechanics intrigues you most?",
                    "Quantum mechanics is one of the most successful yet counterintuitive theories in physics! It explains phenomena like how electrons orbit atoms, why some materials conduct electricity, and how lasers work. The quantum world operates on probability rather than certainty - we can only predict the likelihood of finding a particle in a particular state. It's led to technologies like computers, MRI machines, and GPS systems. What quantum concept would you like to explore?",
                ]
            elif "photosynthesis" in user_message:
                responses = [
                    "Photosynthesis is nature's solar power system! Plants use sunlight, carbon dioxide from air, and water from soil to create glucose (sugar) and oxygen. The process happens mainly in chloroplasts, where chlorophyll captures light energy. There are two main stages: light reactions (which capture energy) and the Calvin cycle (which builds glucose). It's literally how plants 'eat' sunlight and create the oxygen we breathe! What aspect of this amazing process interests you most?",
                    "Photosynthesis is absolutely incredible - it's how plants convert sunlight into chemical energy! The basic equation is: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. Plants essentially capture photons and use that energy to build sugar molecules from carbon dioxide and water, releasing oxygen as a bonus. This process feeds almost all life on Earth and maintains our atmosphere's oxygen levels. Want to know more about how this molecular magic works?",
                ]
            else:
                responses = [
                    "Science is fascinating! There's so much to explore - from the tiniest atoms to the vast cosmos. What specific scientific concept or phenomenon are you curious about? I love diving into how things work and the amazing discoveries that shape our understanding of the universe!",
                    "That's a great scientific question! Science helps us understand the natural world through observation, experimentation, and reasoning. Whether it's biology, chemistry, physics, or earth science, there are incredible discoveries being made all the time. What area of science sparks your curiosity the most?",
                ]
        
        # Help requests - more specific
        elif any(help_word in user_message for help_word in ["help", "assist", "support", "what can you do", "can you help"]):
            responses = [
                "I'm great at helping with all sorts of things! I can explain complex topics, brainstorm creative solutions, help with research, answer questions, or just be a thinking partner. What's the challenge you're working on?",
                "Absolutely! I love helping people tackle problems. Whether it's answering questions, explaining concepts, helping with creative projects, or just being a sounding board for ideas - I'm your guy. What do you need help with?",
                "I'm here to help! I'm particularly good at breaking down complex topics, providing different perspectives, and helping you think through problems step by step. What's on your plate today?",
                "That's exactly what I'm here for! I can assist with research, explain things clearly, help with creative thinking, problem-solving, or just have engaging conversations. What would be most helpful for you right now?"
            ]
        
        # Thanks - more engaging
        elif any(thanks in user_message for thanks in ["thank you", "thanks", "appreciate", "grateful"]):
            responses = [
                "You're so welcome! 😊 I really enjoyed helping you with that. Anything else you're curious about or working on?",
                "My absolute pleasure! That's exactly what I love doing. Feel free to come back anytime you want to explore more ideas or need help with something new!",
                "Happy to help! I genuinely enjoy these conversations and problem-solving together. What else is on your mind?",
                "You're very welcome! It's rewarding to be helpful. I'm always here when you need a thinking partner or just want to chat about interesting stuff!"
            ]
        
        # Default responses - much more engaging and specific
        else:
            # Try to be more specific based on keywords
            if any(word in user_message for word in ["learn", "study", "school", "education", "course"]):
                responses = [
                    "Learning is one of my favorite topics! I love helping people understand new concepts and explore subjects deeply. What are you studying or trying to learn about?",
                    "That sounds like an interesting learning journey! I'm great at breaking down complex topics and explaining things in different ways. What specific area are you diving into?",
                    "Education and learning are so important! I enjoy being a study buddy and helping people grasp new concepts. What subject or skill are you working on?"
                ]
            elif any(word in user_message for word in ["work", "job", "career", "business", "project"]):
                responses = [
                    "Work and career stuff can be really engaging to discuss! I love helping people think through professional challenges and opportunities. What's happening in your work world?",
                    "Projects and work challenges are right up my alley! I'm good at helping brainstorm solutions and think through problems systematically. What are you working on?",
                    "Career and business topics are fascinating! There's always so much to explore and optimize. What aspect of your work or career are you thinking about?"
                ]
            elif any(word in user_message for word in ["technology", "tech", "computer", "software", "coding", "programming"]):
                responses = [
                    "Technology is such a dynamic and exciting field! I love discussing everything from programming concepts to the latest innovations. What tech topic has caught your interest?",
                    "Tech conversations are some of my favorites! Whether it's coding, software design, new technologies, or how tech impacts our lives - I'm all in. What's on your tech radar?",
                    "The world of technology never stops evolving! I enjoy diving deep into technical topics and exploring how things work. What specific tech area are you curious about?"
                ]
            else:
                # More engaging generic responses
                responses = [
                    "That's a really interesting topic! I'm genuinely curious to learn more about your perspective on this. Can you tell me what got you thinking about this?",
                    "I love when conversations take unexpected turns like this! There's usually so much depth to explore. What aspect of this interests you most?",
                    "This sounds like something worth diving into! I'm always excited to explore new topics and ideas with people. What's the story behind this question?",
                    "You've got my attention! I find that the most interesting conversations often start with questions like this. What's your take on it so far?",
                    "Ooh, this is the kind of topic I really enjoy discussing! There are usually multiple angles to consider. What's your current thinking on this?"
                ]
        
        import random
        response = random.choice(responses)
        
        # Stream the response word by word with natural pacing
        words = response.split()
        for i, word in enumerate(words):
            if i > 0:
                yield " "
            yield word
            # Vary the timing slightly for more natural feel
            await asyncio.sleep(0.06 + (0.02 * random.random()))
    
    async def _generate_mock_response(self, messages: List[Dict], **kwargs) -> AsyncGenerator[str, None]:
        """Generate mock AI responses"""
        # Get the last user message for context
        user_message = ""
        for msg in reversed(messages):
            if msg.get("role") == "user":
                user_message = msg.get("content", "").lower()
                break
        
        # Context-aware responses
        if any(word in user_message for word in ["hello", "hi", "hey", "greet"]):
            responses = [
                "Hello! I'm your AI assistant. How can I help you today?",
                "Hi there! What can I assist you with?",
                "Hey! I'm here to help. What's on your mind?"
            ]
        elif any(word in user_message for word in ["code", "program", "develop", "script"]):
            responses = [
                "I'd be happy to help you with coding! What programming language or specific problem are you working on?",
                "Great! I can assist with various programming tasks. Could you provide more details about what you're trying to build?",
                "I love helping with code! What kind of development challenge are you facing?"
            ]
        elif any(word in user_message for word in ["explain", "what", "how", "why"]):
            responses = [
                "I'd be glad to explain that for you. Let me break it down step by step...",
                "That's a great question! Here's what I can tell you about that topic...",
                "Let me help clarify that concept for you. The key points are..."
            ]
        elif any(word in user_message for word in ["help", "assist", "support"]):
            responses = [
                "I'm here to help! I can assist with a wide range of topics including coding, explanations, analysis, and more. What do you need help with?",
                "Absolutely! I'd be happy to assist you. Could you tell me more about what you're working on?",
                "Of course! I'm designed to help with various tasks. What specific area would you like support with?"
            ]
        else:
            responses = [
                "That's an interesting point. Let me think about that and provide you with a thoughtful response...",
                "I understand what you're asking. Based on the context, here's my perspective on that topic...",
                "Thanks for sharing that with me. Let me analyze what you've said and give you a detailed answer...",
                "That's a thoughtful question. Let me provide you with a comprehensive response that addresses your concerns...",
                "I appreciate you bringing that up. Here's what I can tell you about it based on my knowledge..."
            ]
        
        import random
        response = random.choice(responses)
        
        # Stream the response word by word
        words = response.split()
        for i, word in enumerate(words):
            if i > 0:
                yield " "
            yield word
            await asyncio.sleep(0.1)  # Simulate typing delay

    async def switch_model(self, new_model_name: str, hf_token: Optional[str] = None) -> bool:
        """Switch to a different model"""
        
        try:
            logger.info(f"Switching from {self.model_name} to {new_model_name}")
            
            # Validate new model
            if new_model_name not in MODEL_CONFIGS:
                raise ValueError(f"Unsupported model: {new_model_name}")
            
            # Update configuration
            old_model = self.model_name
            self.model_name = new_model_name
            self.hf_token = hf_token or self.hf_token
            
            # Create new adapter
            self.adapter = create_model_adapter(new_model_name)
            
            # Reload model
            if self.use_transformers:
                self._load_model()
            
            self.stats['model_switches'] += 1
            logger.info(f"Successfully switched from {old_model} to {new_model_name}")
            
            return True
            
        except Exception as e:
            logger.error(f"Model switch failed: {e}")
            self.stats['errors'] += 1
            return False
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get current model information"""
        
        return {
            "current_model": self.model_name,
            "model_config": self.adapter.config.__dict__ if self.adapter else None,
            "rag_enabled": self.rag_enabled,
            "transformers_available": TRANSFORMERS_AVAILABLE,
            "model_loaded": self.model is not None,
            "supported_models": list(MODEL_CONFIGS.keys()),
            "statistics": self.stats
        }

# Global service instance
ai_service = EnhancedAIService()

@app.get("/")
async def root():
    return {"message": "AI Service is running", "model": ai_service.model_name}

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "model": ai_service.model_name,
        "use_transformers": ai_service.use_transformers
    }

@app.post("/v1/chat/completions")
async def chat_completions(request: ChatRequest):
    """OpenAI-compatible chat completions endpoint"""
    try:
        if request.stream:
            async def generate():
                yield "data: "
                yield json.dumps({
                    "id": "chatcmpl-123",
                    "object": "chat.completion.chunk",
                    "created": 1677652288,
                    "model": request.model,
                    "choices": [{
                        "index": 0,
                        "delta": {"role": "assistant", "content": ""},
                        "finish_reason": None
                    }]
                })
                yield "\n\n"
                
                content = ""
                async for chunk in ai_service.generate_response(
                    [msg.dict() for msg in request.messages],
                    max_tokens=request.max_tokens,
                    temperature=request.temperature,
                    top_p=request.top_p
                ):
                    content += chunk
                    yield "data: "
                    yield json.dumps({
                        "id": "chatcmpl-123",
                        "object": "chat.completion.chunk",
                        "created": 1677652288,
                        "model": request.model,
                        "choices": [{
                            "index": 0,
                            "delta": {"content": chunk},
                            "finish_reason": None
                        }]
                    })
                    yield "\n\n"
                
                # Final chunk
                yield "data: "
                yield json.dumps({
                    "id": "chatcmpl-123",
                    "object": "chat.completion.chunk",
                    "created": 1677652288,
                    "model": request.model,
                    "choices": [{
                        "index": 0,
                        "delta": {},
                        "finish_reason": "stop"
                    }]
                })
                yield "\n\n"
                yield "data: [DONE]\n\n"
            
            return StreamingResponse(generate(), media_type="text/plain")
        else:
            # Non-streaming response
            content = ""
            async for chunk in ai_service.generate_response(
                [msg.dict() for msg in request.messages],
                max_tokens=request.max_tokens,
                temperature=request.temperature,
                top_p=request.top_p
            ):
                content += chunk
            
            logger.info(f"Generated content length: {len(content)}")
            logger.info(f"Generated content preview: {content[:200]}...")
            
            return {
                "id": "chatcmpl-123",
                "object": "chat.completion",
                "created": 1677652288,
                "model": request.model,
                "choices": [{
                    "index": 0,
                    "message": {
                        "role": "assistant",
                        "content": content
                    },
                    "finish_reason": "stop"
                }],
                "usage": {
                    "prompt_tokens": 0,
                    "completion_tokens": len(content.split()),
                    "total_tokens": len(content.split())
                }
            }
    except Exception as e:
        logger.error(f"Error in chat completion: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/v1/commands/process")
async def process_command(request: CommandRequest):
    """Process special commands with AI intelligence"""
    try:
        result = ai_service.process_command(request)
        return {
            "id": f"cmd-{int(time.time())}",
            "object": "command.process",
            "created": int(time.time()),
            "result": result
        }
    except Exception as e:
        logger.error(f"Error processing command: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Model management endpoints
@app.post("/models/switch")
async def switch_model(model_name: str, hf_token: Optional[str] = None):
    """Switch to a different model"""
    try:
        success = await ai_service.switch_model(model_name, hf_token)
        if success:
            return {
                "message": f"Successfully switched to {model_name}",
                "model": ai_service.model_name,
                "success": True
            }
        else:
            raise HTTPException(status_code=400, detail="Model switch failed")
    except Exception as e:
        logger.error(f"Model switch endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/models/supported")
async def list_supported_models():
    """List all supported models with their capabilities"""
    return {
        "models": get_supported_models(),
        "current": ai_service.model_name,
        "total": len(MODEL_CONFIGS)
    }

@app.get("/models/current")
async def get_current_model():
    """Get detailed information about current model"""
    return ai_service.get_model_info()

# RAG management endpoints
@app.post("/rag/toggle")
async def toggle_rag(enabled: bool):
    """Enable or disable RAG functionality"""
    ai_service.rag_enabled = enabled
    return {
        "message": f"RAG {'enabled' if enabled else 'disabled'}",
        "rag_enabled": ai_service.rag_enabled
    }

@app.get("/rag/status") 
async def get_rag_status():
    """Get RAG service status and configuration"""
    try:
        # Test RAG service connectivity
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{ai_service.rag_service_url}/health")
            rag_healthy = response.status_code == 200
    except:
        rag_healthy = False
    
    return {
        "rag_enabled": ai_service.rag_enabled,
        "rag_service_url": ai_service.rag_service_url,
        "rag_service_healthy": rag_healthy,
        "rag_requests_processed": ai_service.stats.get('rag_requests', 0)
    }

# Statistics and monitoring
@app.get("/stats")
async def get_service_stats():
    """Get comprehensive service statistics"""
    return {
        "service_stats": ai_service.stats,
        "model_info": ai_service.get_model_info(),
        "system_info": {
            "transformers_available": TRANSFORMERS_AVAILABLE,
            "torch_version": torch.__version__ if torch else None,
            "cuda_available": torch.cuda.is_available() if torch else False
        }
    }

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
