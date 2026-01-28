import os
import json
import re
from typing import Dict, List, Any
from django.conf import settings
import openai
from azure.identity import DefaultAzureCredential
from azure.storage.blob import BlobServiceClient


class CVAnalysisService:
    """Service for analyzing CV files and extracting information"""
    
    def __init__(self):
        self.openai_client = self._setup_openai_client()
    
    def _setup_openai_client(self):
        """Setup OpenAI client with Azure configuration"""
        try:
            client = openai.AzureOpenAI(
                api_key=settings.AZURE_OPENAI_API_KEY,
                api_version="2024-02-15-preview",
                azure_endpoint=settings.AZURE_OPENAI_ENDPOINT
            )
            return client
        except Exception as e:
            print(f"Error setting up OpenAI client: {e}")
            return None
    
    def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file"""
        try:
            import PyPDF2
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text()
                return text
        except Exception as e:
            print(f"Error extracting PDF text: {e}")
            return ""
    
    def extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file"""
        try:
            import docx
            doc = docx.Document(file_path)
            text = ""
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
            return text
        except Exception as e:
            print(f"Error extracting DOCX text: {e}")
            return ""
    
    def extract_text(self, file_path: str) -> str:
        """Extract text from various file formats"""
        file_extension = os.path.splitext(file_path)[1].lower()
        
        if file_extension == '.pdf':
            return self.extract_text_from_pdf(file_path)
        elif file_extension in ['.docx', '.doc']:
            return self.extract_text_from_docx(file_path)
        else:
            # Try to read as plain text
            try:
                with open(file_path, 'r', encoding='utf-8') as file:
                    return file.read()
            except:
                return ""
    
    def analyze_with_ai(self, text: str) -> Dict[str, Any]:
        """Use AI to analyze CV text and extract structured information"""
        if not self.openai_client:
            return self._fallback_analysis(text)
        
        try:
            prompt = f"""
            Analyze the following CV text and extract structured information. Return a JSON response with the following structure:
            {{
                "skills": ["skill1", "skill2", ...],
                "experience_years": number,
                "education_level": "Bachelor's/Master's/PhD/etc",
                "current_role": "current job title",
                "industries": ["industry1", "industry2", ...],
                "strengths": ["strength1", "strength2", ...],
                "areas_for_improvement": ["area1", "area2", ...],
                "summary": "brief professional summary"
            }}
            
            CV Text:
            {text}
            """
            
            response = self.openai_client.chat.completions.create(
                model=settings.AZURE_OPENAI_DEPLOYMENT,
                messages=[
                    {"role": "system", "content": "You are an expert CV analyzer. Extract structured information from CVs and return valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=1000
            )
            
            result = json.loads(response.choices[0].message.content)
            return result
            
        except Exception as e:
            print(f"Error in AI analysis: {e}")
            return self._fallback_analysis(text)
    
    def _fallback_analysis(self, text: str) -> Dict[str, Any]:
        """Fallback analysis using regex patterns when AI is not available"""
        # Basic skill extraction using common patterns
        skills = []
        skill_patterns = [
            r'\b(?:Python|JavaScript|Java|C\+\+|React|Angular|Vue|Node\.js|Django|Flask|Spring|Laravel)\b',
            r'\b(?:SQL|PostgreSQL|MySQL|MongoDB|Redis|Elasticsearch)\b',
            r'\b(?:AWS|Azure|GCP|Docker|Kubernetes|Jenkins|Git)\b',
            r'\b(?:Machine Learning|AI|Data Science|Analytics|Statistics)\b',
            r'\b(?:Project Management|Leadership|Communication|Teamwork)\b'
        ]
        
        for pattern in skill_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            skills.extend(matches)
        
        # Extract experience years
        experience_years = 0
        exp_patterns = [
            r'(\d+)\+?\s*years?\s*(?:of\s*)?experience',
            r'experience\s*:?\s*(\d+)\+?\s*years?'
        ]
        
        for pattern in exp_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                experience_years = int(match.group(1))
                break
        
        return {
            "skills": list(set(skills)),
            "experience_years": experience_years,
            "education_level": "Unknown",
            "current_role": "Unknown",
            "industries": [],
            "strengths": [],
            "areas_for_improvement": [],
            "summary": text[:200] + "..." if len(text) > 200 else text
        }
    
    def analyze_cv(self, file_path: str) -> Dict[str, Any]:
        """Main method to analyze a CV file"""
        # Extract text
        text = self.extract_text(file_path)
        if not text:
            raise ValueError("Could not extract text from the file")
        
        # Analyze with AI
        analysis = self.analyze_with_ai(text)
        
        return {
            "text": text,
            **analysis
        }


class AIAnalysisService:
    """Service for AI-powered career analysis and recommendations"""
    
    def __init__(self):
        self.openai_client = self._setup_openai_client()
    
    def _setup_openai_client(self):
        """Setup OpenAI client with Azure configuration"""
        try:
            client = openai.AzureOpenAI(
                api_key=settings.AZURE_OPENAI_API_KEY,
                api_version="2024-02-15-preview",
                azure_endpoint=settings.AZURE_OPENAI_ENDPOINT
            )
            return client
        except Exception as e:
            print(f"Error setting up OpenAI client: {e}")
            return None
    
    def generate_career_plan(self, cv_analysis: Dict, user_responses: List[Dict]) -> Dict[str, Any]:
        """Generate a personalized career plan based on CV analysis and user responses"""
        if not self.openai_client:
            return self._fallback_career_plan(cv_analysis, user_responses)
        
        try:
            prompt = f"""
            Based on the following CV analysis and user responses, create a comprehensive career development plan.
            
            CV Analysis:
            {json.dumps(cv_analysis, indent=2)}
            
            User Responses:
            {json.dumps(user_responses, indent=2)}
            
            Return a JSON response with this structure:
            {{
                "career_goals": ["goal1", "goal2", ...],
                "skill_gaps": [
                    {{"skill": "skill_name", "current_level": "beginner/intermediate/advanced", "target_level": "intermediate/advanced/expert", "priority": "high/medium/low"}}
                ],
                "learning_path": [
                    {{"title": "Learning item", "type": "course/certification/practice", "duration": "X weeks", "priority": "high/medium/low", "description": "..."}}
                ],
                "timeline": {{
                    "short_term": ["action1", "action2", ...],
                    "medium_term": ["action1", "action2", ...],
                    "long_term": ["action1", "action2", ...]
                }},
                "recommendations": ["recommendation1", "recommendation2", ...]
            }}
            """
            
            response = self.openai_client.chat.completions.create(
                model=settings.AZURE_OPENAI_DEPLOYMENT,
                messages=[
                    {"role": "system", "content": "You are an expert career counselor. Create detailed, actionable career development plans."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=2000
            )
            
            result = json.loads(response.choices[0].message.content)
            return result
            
        except Exception as e:
            print(f"Error generating career plan: {e}")
            return self._fallback_career_plan(cv_analysis, user_responses)
    
    def _fallback_career_plan(self, cv_analysis: Dict, user_responses: List[Dict]) -> Dict[str, Any]:
        """Fallback career plan when AI is not available"""
        return {
            "career_goals": ["Advance in current field", "Develop new skills", "Increase marketability"],
            "skill_gaps": [
                {"skill": "Communication", "current_level": "intermediate", "target_level": "advanced", "priority": "high"},
                {"skill": "Leadership", "current_level": "beginner", "target_level": "intermediate", "priority": "medium"}
            ],
            "learning_path": [
                {"title": "Communication Skills Course", "type": "course", "duration": "4 weeks", "priority": "high", "description": "Improve verbal and written communication"},
                {"title": "Leadership Workshop", "type": "course", "duration": "6 weeks", "priority": "medium", "description": "Develop leadership and management skills"}
            ],
            "timeline": {
                "short_term": ["Complete communication course", "Update LinkedIn profile"],
                "medium_term": ["Take on leadership role", "Network with industry professionals"],
                "long_term": ["Apply for senior positions", "Consider advanced certifications"]
            },
            "recommendations": ["Focus on skill development", "Build professional network", "Stay updated with industry trends"]
        }
