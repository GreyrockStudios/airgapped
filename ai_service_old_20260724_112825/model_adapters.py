from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from dataclasses import dataclass
import re
import logging

logger = logging.getLogger(__name__)

@dataclass
class ModelConfig:
    name: str
    max_context_length: int
    supports_system_messages: bool
    chat_template: str
    stop_tokens: List[str]
    context_ratio: float = 0.7  # How much of context to use for RAG
    special_tokens: Dict[str, str] = None

class BaseModelAdapter(ABC):
    """Base class for model-specific adapters"""
    
    def __init__(self, config: ModelConfig):
        self.config = config
        
    @abstractmethod
    def format_prompt_with_context(self, 
                                   messages: List[Dict], 
                                   context_chunks: List[Dict],
                                   max_context_tokens: int) -> str:
        """Format prompt with RAG context for specific model"""
        pass
    
    @abstractmethod
    def format_prompt_without_context(self, messages: List[Dict]) -> str:
        """Format prompt without RAG context"""
        pass
    
    def calculate_context_budget(self, messages: List[Dict]) -> int:
        """Calculate how many tokens available for RAG context"""
        
        # Estimate message tokens (rough: 1 token ≈ 4 characters)
        message_text = " ".join([msg.get('content', '') for msg in messages])
        estimated_message_tokens = len(message_text) // 4
        
        # Reserve space for response and formatting overhead
        response_reserve = 800
        formatting_overhead = 200
        
        available_for_rag = (
            self.config.max_context_length - 
            estimated_message_tokens - 
            response_reserve - 
            formatting_overhead
        )
        
        return max(0, int(available_for_rag * self.config.context_ratio))
    
    def _build_context_section(self, context_chunks: List[Dict], max_tokens: int) -> str:
        """Build context section from chunks within token budget"""
        
        if not context_chunks:
            return ""
        
        context_parts = []
        used_tokens = 0
        
        for i, chunk in enumerate(context_chunks):
            content = chunk.get('content', '')
            source = chunk.get('source_document', 'unknown')
            chunk_type = chunk.get('chunk_type', 'text')
            
            # Format chunk with source attribution
            if chunk_type == 'table':
                chunk_text = f"[Table from {source}]\n{content}\n"
            elif chunk_type == 'statistics':
                chunk_text = f"[Statistics from {source}]\n{content}\n"
            else:
                chunk_text = f"[Source: {source}]\n{content}\n"
            
            # Estimate tokens
            estimated_tokens = len(chunk_text) // 4
            
            if used_tokens + estimated_tokens <= max_tokens:
                context_parts.append(chunk_text)
                used_tokens += estimated_tokens
            else:
                # Try to fit a truncated version
                remaining = max_tokens - used_tokens
                if remaining > 100:  # Minimum useful chunk
                    truncated = chunk_text[:remaining * 4]
                    context_parts.append(f"{truncated}...[truncated]")
                break
        
        return "\n---\n".join(context_parts)

class LlamaAdapter(BaseModelAdapter):
    """Adapter for Llama 2/3 models"""
    
    def format_prompt_with_context(self, 
                                   messages: List[Dict], 
                                   context_chunks: List[Dict],
                                   max_context_tokens: int) -> str:
        """Format Llama 2/3 chat with RAG context"""
        
        # Build context section
        context_text = self._build_context_section(context_chunks, max_context_tokens)
        
        # Create system message with context
        system_message = f"""You are a helpful, knowledgeable AI assistant. Use the following context information to provide accurate and detailed responses when relevant.

<context>
{context_text}
</context>

Instructions:
- When answering questions, prioritize information from the provided context
- If the context contains relevant information, cite it in your response
- For data analysis questions, use the specific numbers and details provided
- If the context doesn't contain relevant information, use your general knowledge
- Be precise and factual in your responses"""

        # Format using Llama chat template
        formatted_prompt = f"<s>[INST] <<SYS>>\n{system_message}\n<</SYS>>\n\n"
        
        # Add conversation history
        conversation_messages = messages.copy()
        
        for i, message in enumerate(conversation_messages):
            role = message.get('role', 'user')
            content = message.get('content', '')
            
            if role == 'user':
                if i == 0:
                    formatted_prompt += f"{content} [/INST]"
                else:
                    formatted_prompt += f" <s>[INST] {content} [/INST]"
            elif role == 'assistant':
                formatted_prompt += f" {content} </s>"
        
        # If the last message wasn't from user, we need to close properly
        if conversation_messages and conversation_messages[-1].get('role') != 'user':
            formatted_prompt += " <s>[INST] "
        
        return formatted_prompt
    
    def format_prompt_without_context(self, messages: List[Dict]) -> str:
        """Format Llama prompt without RAG context"""
        
        formatted_prompt = "<s>[INST] "
        
        for i, message in enumerate(messages):
            role = message.get('role', 'user')
            content = message.get('content', '')
            
            if role == 'user':
                if i == 0:
                    formatted_prompt += f"{content} [/INST]"
                else:
                    formatted_prompt += f" <s>[INST] {content} [/INST]"
            elif role == 'assistant':
                formatted_prompt += f" {content} </s>"
        
        return formatted_prompt

class DialoGPTAdapter(BaseModelAdapter):
    """Adapter for DialoGPT models"""
    
    def format_prompt_with_context(self, 
                                   messages: List[Dict], 
                                   context_chunks: List[Dict],
                                   max_context_tokens: int) -> str:
        """Format DialoGPT conversational prompt with context"""
        
        # DialoGPT works best with conversational flow
        # Inject context naturally into the conversation
        context_text = self._build_context_section(context_chunks, max_context_tokens)
        
        if not context_text:
            return self.format_prompt_without_context(messages)
        
        formatted_parts = []
        
        # Add context as a system-like message at the start
        formatted_parts.append(f"Context: {context_text}")
        formatted_parts.append("---")
        
        # Add conversation history
        for message in messages:
            role = message.get('role', 'user')
            content = message.get('content', '')
            
            if role == 'user':
                formatted_parts.append(f"Human: {content}")
            elif role == 'assistant':
                formatted_parts.append(f"AI: {content}")
        
        # Add AI prefix for next response
        formatted_parts.append("AI:")
        
        return "\n".join(formatted_parts)
    
    def format_prompt_without_context(self, messages: List[Dict]) -> str:
        """Format DialoGPT conversational prompt"""
        
        formatted_parts = []
        
        for message in messages:
            role = message.get('role', 'user')
            content = message.get('content', '')
            
            if role == 'user':
                formatted_parts.append(f"Human: {content}")
            elif role == 'assistant':
                formatted_parts.append(f"AI: {content}")
        
        formatted_parts.append("AI:")
        return "\n".join(formatted_parts)

class MistralAdapter(BaseModelAdapter):
    """Adapter for Mistral models"""
    
    def format_prompt_with_context(self, 
                                   messages: List[Dict], 
                                   context_chunks: List[Dict],
                                   max_context_tokens: int) -> str:
        """Format Mistral instruction prompt with context"""
        
        context_text = self._build_context_section(context_chunks, max_context_tokens)
        
        # Mistral instruction format
        formatted_prompt = "<s>[INST] "
        
        # Add context as part of instruction
        if context_text:
            formatted_prompt += f"Using the following context information, please answer the question:\n\n{context_text}\n\n"
        
        # Add the conversation
        conversation_text = self._format_conversation(messages)
        formatted_prompt += f"{conversation_text} [/INST]"
        
        return formatted_prompt
    
    def format_prompt_without_context(self, messages: List[Dict]) -> str:
        """Format Mistral instruction prompt"""
        
        conversation_text = self._format_conversation(messages)
        return f"<s>[INST] {conversation_text} [/INST]"
    
    def _format_conversation(self, messages: List[Dict]) -> str:
        """Format conversation for Mistral"""
        
        if len(messages) == 1:
            return messages[0].get('content', '')
        
        # For multi-turn, format as conversation
        formatted_parts = []
        for message in messages:
            role = message.get('role', 'user')
            content = message.get('content', '')
            
            if role == 'user':
                formatted_parts.append(f"User: {content}")
            elif role == 'assistant':
                formatted_parts.append(f"Assistant: {content}")
        
        return "\n".join(formatted_parts)

class CodeLlamaAdapter(LlamaAdapter):
    """Adapter for CodeLlama models (extends Llama adapter)"""
    
    def format_prompt_with_context(self, 
                                   messages: List[Dict], 
                                   context_chunks: List[Dict],
                                   max_context_tokens: int) -> str:
        """Format CodeLlama prompt with code-specific context handling"""
        
        # Enhanced context building for code
        context_text = self._build_code_context(context_chunks, max_context_tokens)
        
        system_message = f"""You are a helpful coding assistant. Use the following context information to provide accurate code analysis and solutions.

<context>
{context_text}
</context>

Instructions:
- When analyzing code, refer to the specific files and functions shown in context
- Provide working code examples when possible
- Explain technical concepts clearly
- If the context contains code or technical documentation, use it as the authoritative source"""

        # Use Llama format but with code-specific system message
        formatted_prompt = f"<s>[INST] <<SYS>>\n{system_message}\n<</SYS>>\n\n"
        
        for i, message in enumerate(messages):
            role = message.get('role', 'user')
            content = message.get('content', '')
            
            if role == 'user':
                if i == 0:
                    formatted_prompt += f"{content} [/INST]"
                else:
                    formatted_prompt += f" <s>[INST] {content} [/INST]"
            elif role == 'assistant':
                formatted_prompt += f" {content} </s>"
        
        return formatted_prompt
    
    def _build_code_context(self, context_chunks: List[Dict], max_tokens: int) -> str:
        """Build context section optimized for code"""
        
        if not context_chunks:
            return ""
        
        context_parts = []
        used_tokens = 0
        
        for chunk in context_chunks:
            content = chunk.get('content', '')
            source = chunk.get('source_document', 'unknown')
            chunk_type = chunk.get('chunk_type', 'text')
            
            # Special formatting for code chunks
            if chunk_type in ['code', 'function', 'class']:
                chunk_text = f"```\n[File: {source}]\n{content}\n```\n"
            else:
                chunk_text = f"[Documentation: {source}]\n{content}\n"
            
            estimated_tokens = len(chunk_text) // 4
            
            if used_tokens + estimated_tokens <= max_tokens:
                context_parts.append(chunk_text)
                used_tokens += estimated_tokens
            else:
                break
        
        return "\n---\n".join(context_parts)

class OpenAICompatibleAdapter(BaseModelAdapter):
    """Adapter for OpenAI-compatible APIs (like local OpenAI-format endpoints)"""
    
    def format_prompt_with_context(self, 
                                   messages: List[Dict], 
                                   context_chunks: List[Dict],
                                   max_context_tokens: int) -> str:
        """Format for OpenAI-compatible chat format"""
        
        context_text = self._build_context_section(context_chunks, max_context_tokens)
        
        # Insert context as system message
        formatted_messages = []
        
        if context_text:
            formatted_messages.append({
                "role": "system",
                "content": f"Use the following context to answer questions when relevant:\n\n{context_text}"
            })
        
        # Add conversation messages
        formatted_messages.extend(messages)
        
        # Convert to text format (since we're not using actual OpenAI API)
        formatted_parts = []
        for msg in formatted_messages:
            role = msg.get('role', 'user')
            content = msg.get('content', '')
            
            if role == 'system':
                formatted_parts.append(f"System: {content}")
            elif role == 'user':
                formatted_parts.append(f"User: {content}")
            elif role == 'assistant':
                formatted_parts.append(f"Assistant: {content}")
        
        formatted_parts.append("Assistant:")
        return "\n".join(formatted_parts)
    
    def format_prompt_without_context(self, messages: List[Dict]) -> str:
        """Format without context"""
        
        formatted_parts = []
        for msg in messages:
            role = msg.get('role', 'user')
            content = msg.get('content', '')
            
            if role == 'user':
                formatted_parts.append(f"User: {content}")
            elif role == 'assistant':
                formatted_parts.append(f"Assistant: {content}")
        
        formatted_parts.append("Assistant:")
        return "\n".join(formatted_parts)

class GemmaAdapter(BaseModelAdapter):
    """Adapter for Google Gemma models"""
    
    def format_prompt_with_context(self, 
                                   messages: List[Dict], 
                                   context_chunks: List[Dict],
                                   max_context_tokens: int) -> str:
        """Format for Gemma with RAG context"""
        
        context_text = self._build_context_section(context_chunks, max_context_tokens)
        
        formatted_messages = []
        
        # Add system context if available
        if context_text:
            formatted_messages.append(f"<start_of_turn>user\nContext information:\n{context_text}\n\nPlease use this context to help answer questions when relevant.<end_of_turn>")
        
        # Format conversation messages
        for msg in messages:
            role = msg.get("role", "")
            content = msg.get("content", "").strip()
            
            if role == "user" and content:
                formatted_messages.append(f"<start_of_turn>user\n{content}<end_of_turn>")
            elif role == "assistant" and content and not content.startswith("Error"):
                formatted_messages.append(f"<start_of_turn>model\n{content}<end_of_turn>")
        
        # Add model start token for generation
        conversation = "".join(formatted_messages)
        conversation += "<start_of_turn>model\n"
        
        return conversation
    
    def format_prompt_without_context(self, messages: List[Dict]) -> str:
        """Format for Gemma without RAG context"""
        
        formatted_messages = []
        
        # Format conversation messages
        for msg in messages:
            role = msg.get("role", "")
            content = msg.get("content", "").strip()
            
            if role == "user" and content:
                formatted_messages.append(f"<start_of_turn>user\n{content}<end_of_turn>")
            elif role == "assistant" and content and not content.startswith("Error"):
                formatted_messages.append(f"<start_of_turn>model\n{content}<end_of_turn>")
        
        # Add model start token for generation
        conversation = "".join(formatted_messages)
        conversation += "<start_of_turn>model\n"
        
        return conversation

# Model configurations
MODEL_CONFIGS = {
    "microsoft/DialoGPT-medium": ModelConfig(
        name="DialoGPT-medium",
        max_context_length=1024,
        supports_system_messages=False,
        chat_template="conversational",
        stop_tokens=["<|endoftext|>", "Human:", "AI:"],
        context_ratio=0.5
    ),
    "microsoft/DialoGPT-large": ModelConfig(
        name="DialoGPT-large", 
        max_context_length=1024,
        supports_system_messages=False,
        chat_template="conversational",
        stop_tokens=["<|endoftext|>", "Human:", "AI:"],
        context_ratio=0.5
    ),
    "meta-llama/Llama-2-7b-chat-hf": ModelConfig(
        name="Llama-2-7b-chat",
        max_context_length=4096,
        supports_system_messages=True,
        chat_template="llama_chat",
        stop_tokens=["</s>", "<s>", "[INST]", "[/INST]"],
        context_ratio=0.7
    ),
    "meta-llama/Llama-2-13b-chat-hf": ModelConfig(
        name="Llama-2-13b-chat",
        max_context_length=4096,
        supports_system_messages=True,
        chat_template="llama_chat", 
        stop_tokens=["</s>", "<s>", "[INST]", "[/INST]"],
        context_ratio=0.7
    ),
    "meta-llama/Meta-Llama-3.1-8B-Instruct": ModelConfig(
        name="Llama-3.1-8B-Instruct",
        max_context_length=131072,  # 128K context window!
        supports_system_messages=True,
        chat_template="llama3_chat",
        stop_tokens=["<|end_of_text|>", "<|eot_id|>"],
        context_ratio=0.8
    ),
    "mistralai/Mistral-7B-Instruct-v0.1": ModelConfig(
        name="Mistral-7B-Instruct",
        max_context_length=8192,
        supports_system_messages=True,
        chat_template="mistral_instruct",
        stop_tokens=["</s>", "[INST]", "[/INST]"],
        context_ratio=0.6
    ),
    "codellama/CodeLlama-7b-Instruct-hf": ModelConfig(
        name="CodeLlama-7b-Instruct",
        max_context_length=4096,
        supports_system_messages=True,
        chat_template="llama_chat",
        stop_tokens=["</s>", "<s>", "[INST]", "[/INST]"],
        context_ratio=0.7
    ),
    "codellama/CodeLlama-13b-Instruct-hf": ModelConfig(
        name="CodeLlama-13b-Instruct",
        max_context_length=4096,
        supports_system_messages=True,
        chat_template="llama_chat",
        stop_tokens=["</s>", "<s>", "[INST]", "[/INST]"],
        context_ratio=0.7
    ),
    "google/gemma-2b-it": ModelConfig(
        name="Gemma-2b-it",
        max_context_length=8192,
        supports_system_messages=True,
        chat_template="gemma_instruct",
        stop_tokens=["<end_of_turn>", "<start_of_turn>"],
        context_ratio=0.7
    ),
    "google/gemma-7b-it": ModelConfig(
        name="Gemma-7b-it", 
        max_context_length=8192,
        supports_system_messages=True,
        chat_template="gemma_instruct",
        stop_tokens=["<end_of_turn>", "<start_of_turn>"],
        context_ratio=0.7
    )
}

# Model adapter registry
MODEL_ADAPTERS = {
    "microsoft/DialoGPT-medium": DialoGPTAdapter,
    "microsoft/DialoGPT-large": DialoGPTAdapter,
    "meta-llama/Llama-2-7b-chat-hf": LlamaAdapter,
    "meta-llama/Llama-2-13b-chat-hf": LlamaAdapter,
    "meta-llama/Meta-Llama-3.1-8B-Instruct": LlamaAdapter,
    "mistralai/Mistral-7B-Instruct-v0.1": MistralAdapter,
    "codellama/CodeLlama-7b-Instruct-hf": CodeLlamaAdapter,
    "codellama/CodeLlama-13b-Instruct-hf": CodeLlamaAdapter,
    "google/gemma-2b-it": GemmaAdapter,
    "google/gemma-7b-it": GemmaAdapter,
    "openai-compatible": OpenAICompatibleAdapter
}

def create_model_adapter(model_name: str) -> BaseModelAdapter:
    """Create appropriate adapter for given model"""
    
    if model_name not in MODEL_CONFIGS:
        logger.warning(f"Model {model_name} not in configs, using DialoGPT adapter as fallback")
        model_name = "microsoft/DialoGPT-medium"
    
    config = MODEL_CONFIGS[model_name]
    adapter_class = MODEL_ADAPTERS.get(model_name, DialoGPTAdapter)
    
    return adapter_class(config)

def get_supported_models() -> Dict[str, Dict[str, Any]]:
    """Get list of supported models with their capabilities"""
    
    supported = {}
    
    for model_name, config in MODEL_CONFIGS.items():
        supported[model_name] = {
            "display_name": config.name,
            "context_length": config.max_context_length,
            "supports_system_messages": config.supports_system_messages,
            "optimal_for": _get_model_use_cases(model_name),
            "context_efficiency": config.context_ratio
        }
    
    return supported

def _get_model_use_cases(model_name: str) -> List[str]:
    """Get optimal use cases for each model"""
    
    use_cases = {
        "microsoft/DialoGPT-medium": ["conversational_ai", "chat_applications"],
        "microsoft/DialoGPT-large": ["advanced_conversations", "nuanced_responses"],
        "meta-llama/Llama-2-7b-chat-hf": ["general_purpose", "document_analysis", "reasoning"],
        "meta-llama/Llama-2-13b-chat-hf": ["complex_reasoning", "detailed_analysis", "research"],
        "mistralai/Mistral-7B-Instruct-v0.1": ["instruction_following", "task_completion", "analysis"],
        "codellama/CodeLlama-7b-Instruct-hf": ["code_analysis", "programming", "technical_docs"],
        "codellama/CodeLlama-13b-Instruct-hf": ["advanced_coding", "code_review", "architecture"]
    }
    
    return use_cases.get(model_name, ["general_purpose"])

