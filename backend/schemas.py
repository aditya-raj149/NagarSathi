from pydantic import BaseModel, Field


class ComplaintCreate(BaseModel):
    issue: str = Field(min_length=3)
    description: str = Field(min_length=5)
    area: str = Field(min_length=2)
    ward: str | None = None
    latitude: float
    longitude: float
    photo_url: str | None = None
    photo_data: str | None = None