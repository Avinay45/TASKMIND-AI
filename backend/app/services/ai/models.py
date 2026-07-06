from pydantic import BaseModel, Field
from typing import List, Optional, Literal

class AIChatMessage(BaseModel):
    role: Literal['system', 'user', 'assistant'] = Field(..., description="Role of the message author")
    content: str = Field(..., description="The actual text content of the message")

class AIChatCompletionRequest(BaseModel):
    messages: List[AIChatMessage] = Field(..., description="List of messages representing chat context history")
    temperature: Optional[float] = Field(0.7, ge=0.0, le=2.0, description="Sampling temperature parameter")
    max_tokens: Optional[int] = Field(1000, ge=1, description="Maximum amount of output tokens to generate")
