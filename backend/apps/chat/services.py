import asyncio
import json
import logging
from typing import Dict, List, Optional, AsyncGenerator
import httpx
from django.conf import settings
import os
import random

logger = logging.getLogger(__name__)


class AIService:
    """Service for AI text generation - can use vLLM, OpenAI, or mock responses"""
    
    def __init__(self):
        self.api_url = os.getenv('AI_SERVICE_URL', 'http://ai_service:8000')
        self.model_name = os.getenv('AI_MODEL', 'microsoft/DialoGPT-medium')
        self.timeout = 120.0
        self.use_mock = os.getenv('USE_MOCK_AI', 'false').lower() == 'true'
        
    async def generate_response(
        self, 
        messages: List[Dict[str, str]], 
        stream: bool = True,
        max_tokens: int = 512,
        temperature: float = 0.7,
        top_p: float = 0.9,
        dynamic_tokens: bool = True
    ) -> AsyncGenerator[str, None]:
        """
        Generate AI response using vLLM API or mock responses
        
        Args:
            messages: List of message dictionaries with 'role' and 'content'
            stream: Whether to stream the response
            max_tokens: Maximum tokens to generate
            temperature: Sampling temperature
            top_p: Top-p sampling parameter
            dynamic_tokens: Allow AI to decide response length dynamically
            
        Yields:
            Generated text chunks
        """
        if self.use_mock:
            async for chunk in self._generate_mock_response(messages, stream):
                yield chunk
            return
            
        try:
            # Prepare the request payload for OpenAI-compatible API
            payload = {
                "model": self.model_name,
                "messages": messages,
                "max_tokens": max_tokens,
                "temperature": temperature,
                "top_p": top_p,
                "stream": stream,
                "stop": None,
                "dynamic_tokens": dynamic_tokens
            }
            
            logger.info(f"Sending request to AI Service API: {self.api_url}/v1/chat/completions")
            
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                if stream:
                    async with client.stream(
                        "POST",
                        f"{self.api_url}/v1/chat/completions",
                        json=payload,
                        headers={"Content-Type": "application/json"}
                    ) as response:
                        if response.status_code != 200:
                            error_text = await response.aread()
                            logger.error(f"AI Service API error: {response.status_code} - {error_text}")
                            yield f"Error: Failed to generate response (Status: {response.status_code})"
                            return
                        
                        async for line in response.aiter_lines():
                            if line.startswith("data: "):
                                data = line[6:]  # Remove "data: " prefix
                                
                                if data.strip() == "[DONE]":
                                    break
                                    
                                try:
                                    chunk = json.loads(data)
                                    if "choices" in chunk and len(chunk["choices"]) > 0:
                                        delta = chunk["choices"][0].get("delta", {})
                                        if "content" in delta:
                                            yield delta["content"]
                                except json.JSONDecodeError:
                                    continue
                else:
                    # Non-streaming response
                    response = await client.post(
                        f"{self.api_url}/v1/chat/completions",
                        json=payload,
                        headers={"Content-Type": "application/json"}
                    )
                    
                    if response.status_code != 200:
                        error_text = response.text
                        logger.error(f"AI Service API error: {response.status_code} - {error_text}")
                        yield f"Error: Failed to generate response (Status: {response.status_code})"
                        return
                    
                    result = response.json()
                    if "choices" in result and len(result["choices"]) > 0:
                        content = result["choices"][0]["message"]["content"]
                        yield content
                    else:
                        yield "Error: No response generated"
                        
        except httpx.TimeoutException:
            logger.error("AI Service API request timed out")
            yield "Error: Request timed out. Please try again."
        except httpx.ConnectError:
            logger.error(f"Failed to connect to AI Service API at {self.api_url}")
            yield "Error: AI service is currently unavailable. Please try again later."
        except Exception as e:
            logger.error(f"Unexpected error in AI service: {str(e)}")
            yield f"Error: An unexpected error occurred: {str(e)}"
    
    
    async def _generate_mock_response(
        self, 
        messages: List[Dict[str, str]], 
        stream: bool = True
    ) -> AsyncGenerator[str, None]:
        """Generate mock AI responses for development"""
        
        # Get the last user message for context
        user_message = ""
        for msg in reversed(messages):
            if msg.get("role") == "user":
                user_message = msg.get("content", "").lower()
                break
        
        # Context-aware responses
        responses = []
        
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
                "That's an interesting point. Let me think about that...",
                "I understand what you're asking. Here's my perspective on that...",
                "Thanks for sharing that with me. Based on what you've said, I think...",
                "That's a thoughtful question. Let me provide you with a detailed response...",
                "I appreciate you bringing that up. Here's what I can tell you about it..."
            ]
        
        # Select a random response
        response = random.choice(responses)
        
        if stream:
            # Simulate streaming by yielding words with small delays
            words = response.split()
            for i, word in enumerate(words):
                if i > 0:
                    yield " "
                yield word
                await asyncio.sleep(0.1)  # Small delay to simulate real streaming
        else:
            yield response
    
    async def health_check(self) -> Dict[str, any]:
        """Check if AI service is healthy"""
        if self.use_mock:
            return {
                "status": "healthy",
                "mode": "mock",
                "model": "mock-ai-assistant",
                "api_url": "internal"
            }
            
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(f"{self.api_url}/health")
                if response.status_code == 200:
                    return {
                        "status": "healthy",
                        "mode": "ai_service",
                        "model": self.model_name,
                        "api_url": self.api_url
                    }
                else:
                    return {
                        "status": "unhealthy",
                        "mode": "ai_service",
                        "error": f"Status code: {response.status_code}",
                        "model": self.model_name,
                        "api_url": self.api_url
                    }
        except Exception as e:
            return {
                "status": "unhealthy",
                "mode": "ai_service",
                "error": str(e),
                "model": self.model_name,
                "api_url": self.api_url
            }
    
    def format_messages_for_model(self, chat_history: List[Dict]) -> List[Dict[str, str]]:
        """
        Format chat history for the model
        
        Args:
            chat_history: List of chat messages from database
            
        Returns:
            Formatted messages for the model
        """
        messages = []
        
        # Add enhanced system message for better conversation memory
        messages.append({
            "role": "system",
            "content": "You are a helpful AI assistant with access to conversation history. Use the context from previous messages to provide relevant, coherent responses. Be conversational, remember what the user has told you, and build upon previous topics when appropriate. Provide clear, concise, and accurate responses."
        })
        
        # Add conversation history
        for msg in chat_history:
            role = "user" if msg["message_type"] == "user" else "assistant"
            messages.append({
                "role": role,
                "content": msg["content"]
            })
        
        return messages


# Global service instance
ai_service = AIService()


async def generate_ai_response(
    chat_history: List[Dict], 
    stream: bool = True,
    **kwargs
) -> AsyncGenerator[str, None]:
    """
    Convenience function to generate AI response
    
    Args:
        chat_history: List of chat messages
        stream: Whether to stream the response
        **kwargs: Additional parameters for generation
        
    Yields:
        Generated text chunks
    """
    messages = ai_service.format_messages_for_model(chat_history)
    
    chunk_count = 0
    async for chunk in ai_service.generate_response(
        messages=messages,
        stream=stream,
        **kwargs
    ):
        chunk_count += 1
        logger.info(f"Generated chunk {chunk_count}: '{chunk[:50]}...'")
        yield chunk
    
    logger.info(f"AI response generation completed. Total chunks: {chunk_count}")


async def get_ai_service_status() -> Dict[str, any]:
    """Get the status of the AI service"""
    return await ai_service.health_check()


async def generate_chat_summary(chat_history: List[Dict], max_length: int = 200) -> str:
    """
    Generate an AI-powered summary for a chat session
    
    Args:
        chat_history: List of chat messages
        max_length: Maximum length of the generated summary
        
    Returns:
        Generated summary string
    """
    if not chat_history:
        return "No messages to summarize."
    
    try:
        # Get all messages for comprehensive summary
        conversation_text = ""
        for msg in chat_history:
            if msg.get("message_type") == "user":
                conversation_text += f"User: {msg.get('content', '')}\n"
            elif msg.get("message_type") == "assistant":
                conversation_text += f"Assistant: {msg.get('content', '')}\n"
        
        # Create a prompt for summary generation with Archimedes' personality
        summary_prompt = [
            {
                "role": "system", 
                "content": "You are Archimedes, an AI assistant who loves discovery and problem-solving. Generate a comprehensive summary of this conversation in 2-3 sentences. Focus on the main topics discussed, key questions asked, and important conclusions or insights. Be concise but informative, and reflect your analytical nature."
            },
            {
                "role": "user", 
                "content": f"Summarize this conversation:\n\n{conversation_text}\n\nSummary:"
            }
        ]
        
        # Generate summary using AI service
        generated_summary = ""
        async for chunk in ai_service.generate_response(
            messages=summary_prompt,
            stream=False,
            max_tokens=100,  # Longer summaries
            temperature=0.3,  # Low temperature for consistent summaries
            top_p=0.8
        ):
            generated_summary += chunk
        
        # Clean up the summary
        summary = generated_summary.strip()
        
        # Remove common prefixes
        prefixes_to_remove = ["Summary:", "This conversation", "The conversation", "In this chat"]
        for prefix in prefixes_to_remove:
            if summary.startswith(prefix):
                summary = summary[len(prefix):].strip()
        
        # Limit length
        if len(summary) > max_length:
            summary = summary[:max_length].rsplit('.', 1)[0] + '.'
        
        # Fallback if summary is too short
        if len(summary) < 20:
            # Extract key topics from conversation
            topics = []
            content_lower = conversation_text.lower()
            if 'financial' in content_lower or 'budget' in content_lower:
                topics.append('financial analysis')
            if 'code' in content_lower or 'programming' in content_lower:
                topics.append('programming discussion')
            if 'help' in content_lower or 'question' in content_lower:
                topics.append('Q&A session')
            
            if topics:
                return f"Conversation covering {', '.join(topics)} with detailed discussion and analysis."
            else:
                return "General discussion with questions and detailed responses from the AI assistant."
        
        return summary
        
    except Exception as e:
        logger.error(f"Error generating chat summary: {str(e)}")
        return "Unable to generate summary at this time."


async def generate_key_topics(chat_history: List[Dict], max_topics: int = 5) -> List[str]:
    """
    Generate key topics/tags for a chat session
    
    Args:
        chat_history: List of chat messages
        max_topics: Maximum number of topics to generate
        
    Returns:
        List of key topics/tags
    """
    if not chat_history:
        return ["General Discussion"]
    
    try:
        # Combine all message content
        all_content = ""
        for msg in chat_history:
            content = msg.get('content', '')
            all_content += content + " "
        
        content_lower = all_content.lower()
        topics = []
        
        # Predefined topic categories with keywords
        topic_keywords = {
            "Programming": ["code", "programming", "function", "variable", "debug", "algorithm"],
            "Financial Analysis": ["financial", "budget", "revenue", "cost", "profit", "investment"],
            "Data Analysis": ["data", "analysis", "statistics", "chart", "graph", "metrics"],
            "Project Management": ["project", "task", "deadline", "milestone", "planning"],
            "Technical Support": ["help", "problem", "issue", "error", "fix", "solution"],
            "Research": ["research", "study", "investigate", "analyze", "explore"],
            "Documentation": ["document", "documentation", "guide", "manual", "instructions"],
            "Strategy": ["strategy", "plan", "approach", "method", "framework"],
            "Compliance": ["compliance", "regulation", "policy", "audit", "requirement"],
            "Security": ["security", "secure", "protection", "risk", "vulnerability"]
        }
        
        # Check for topic keywords
        for topic, keywords in topic_keywords.items():
            if any(keyword in content_lower for keyword in keywords):
                topics.append(topic)
        
        # If no predefined topics found, generate generic ones
        if not topics:
            if len(chat_history) > 10:
                topics.append("Extended Discussion")
            if any("?" in msg.get('content', '') for msg in chat_history):
                topics.append("Q&A Session")
            topics.append("AI Assistance")
        
        return topics[:max_topics]
        
    except Exception as e:
        logger.error(f"Error generating key topics: {str(e)}")
        return ["General Discussion"]


async def generate_chat_title(chat_history: List[Dict], max_length: int = 50) -> str:
    """
    Generate an AI-powered title for a chat session based on the conversation
    
    Args:
        chat_history: List of chat messages
        max_length: Maximum length of the generated title
        
    Returns:
        Generated title string
    """
    if not chat_history:
        return "New Chat"
    
    try:
        # Get the first few messages to understand the topic
        context_messages = chat_history[:4]  # First 4 messages for context
        
        # Create a summary of the conversation
        conversation_text = ""
        for msg in context_messages:
            if msg.get("message_type") == "user":
                conversation_text += f"User: {msg.get('content', '')}\n"
            elif msg.get("message_type") == "assistant":
                conversation_text += f"Assistant: {msg.get('content', '')}\n"
        
        # Create a prompt for title generation with Archimedes' personality
        title_prompt = [
            {
                "role": "system", 
                "content": "You are Archimedes, an AI assistant who loves discovery and problem-solving. Generate a short, descriptive title (2-6 words) for this conversation that captures the essence of what was discussed. Focus on the main topic, question, or problem being explored. Make it engaging and specific. Do not include quotes or special characters."
            },
            {
                "role": "user", 
                "content": f"Create an engaging title for this conversation:\n\n{conversation_text}\n\nTitle:"
            }
        ]
        
        # Generate title using AI service
        generated_title = ""
        async for chunk in ai_service.generate_response(
            messages=title_prompt,
            stream=False,
            max_tokens=15,  # Short titles only
            temperature=0.3,  # Low temperature for consistent titles
            top_p=0.8
        ):
            generated_title += chunk
        
        # Clean up the title
        title = generated_title.strip()
        
        # Remove common prefixes and suffixes
        prefixes_to_remove = ["Title:", "Chat about", "Conversation about", "Discussion on"]
        for prefix in prefixes_to_remove:
            if title.startswith(prefix):
                title = title[len(prefix):].strip()
        
        # Remove quotes and special characters
        title = title.replace('"', '').replace("'", "").replace(':', '').strip()
        
        # Limit length
        if len(title) > max_length:
            title = title[:max_length].rsplit(' ', 1)[0]  # Cut at word boundary
        
        # Fallback if title is too short or empty
        if len(title) < 3:
            # Try to extract topic from first user message
            first_user_message = ""
            for msg in chat_history:
                if msg.get("message_type") == "user":
                    first_user_message = msg.get("content", "")[:50]
                    break
            
            if first_user_message:
                return f"Chat about {first_user_message}"
            else:
                return "New Chat"
        
        return title
        
    except Exception as e:
        logger.error(f"Error generating chat title: {str(e)}")
        # Fallback to topic extraction from first message
        for msg in chat_history:
            if msg.get("message_type") == "user":
                content = msg.get("content", "")
                if len(content) > 10:
                    # Extract first few words as title
                    words = content.split()[:4]
                    return " ".join(words) + ("..." if len(content.split()) > 4 else "")
        
        return "New Chat"
