from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
import json
import os
from .models import CVUpload, CareerQuestion, UserResponse
from .services import CVAnalysisService, AIAnalysisService


def home(request):
    """Main landing page"""
    return render(request, 'cv_analysis/home.html')


@login_required
def upload_cv(request):
    """CV upload page"""
    if request.method == 'POST':
        file = request.FILES.get('cv_file')
        if file:
            # Save the file
            cv_upload = CVUpload.objects.create(
                user=request.user,
                file=file,
                original_filename=file.name
            )
            
            # Process the CV
            analysis_service = CVAnalysisService()
            try:
                analysis_result = analysis_service.analyze_cv(cv_upload.file.path)
                
                # Update the CV upload with analysis results
                cv_upload.extracted_text = analysis_result.get('text', '')
                cv_upload.skills = analysis_result.get('skills', [])
                cv_upload.experience_years = analysis_result.get('experience_years')
                cv_upload.education_level = analysis_result.get('education_level')
                cv_upload.current_role = analysis_result.get('current_role')
                cv_upload.industries = analysis_result.get('industries', [])
                cv_upload.save()
                
                messages.success(request, 'CV uploaded and analyzed successfully!')
                return redirect('career_questions')
            except Exception as e:
                messages.error(request, f'Error analyzing CV: {str(e)}')
                return redirect('upload_cv')
        else:
            messages.error(request, 'Please select a file to upload.')
    
    return render(request, 'cv_analysis/upload_cv.html')


@login_required
def career_questions(request):
    """Career personalization questions page"""
    questions = CareerQuestion.objects.filter(is_active=True).order_by('order')
    
    if request.method == 'POST':
        # Save user responses
        for question in questions:
            response_key = f'question_{question.id}'
            response_text = request.POST.get(response_key)
            if response_text:
                UserResponse.objects.update_or_create(
                    user=request.user,
                    question=question,
                    defaults={'response_text': response_text}
                )
        
        messages.success(request, 'Your responses have been saved!')
        return redirect('career_planning_dashboard')
    
    return render(request, 'cv_analysis/career_questions.html', {
        'questions': questions
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def analyze_cv_api(request):
    """API endpoint for CV analysis"""
    try:
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Save the file temporarily
        cv_upload = CVUpload.objects.create(
            user=request.user,
            file=file,
            original_filename=file.name
        )
        
        # Analyze the CV
        analysis_service = CVAnalysisService()
        analysis_result = analysis_service.analyze_cv(cv_upload.file.path)
        
        # Update the CV upload with results
        cv_upload.extracted_text = analysis_result.get('text', '')
        cv_upload.skills = analysis_result.get('skills', [])
        cv_upload.experience_years = analysis_result.get('experience_years')
        cv_upload.education_level = analysis_result.get('education_level')
        cv_upload.current_role = analysis_result.get('current_role')
        cv_upload.industries = analysis_result.get('industries', [])
        cv_upload.save()
        
        return Response({
            'success': True,
            'analysis': analysis_result,
            'cv_id': cv_upload.id
        })
    
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_career_questions_api(request):
    """API endpoint to get career questions"""
    questions = CareerQuestion.objects.filter(is_active=True).order_by('order')
    questions_data = []
    
    for question in questions:
        questions_data.append({
            'id': question.id,
            'text': question.question_text,
            'type': question.question_type,
            'order': question.order
        })
    
    return Response({'questions': questions_data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_responses_api(request):
    """API endpoint to submit career question responses"""
    try:
        responses = request.data.get('responses', [])
        
        for response_data in responses:
            question_id = response_data.get('question_id')
            response_text = response_data.get('response_text')
            
            if question_id and response_text:
                question = CareerQuestion.objects.get(id=question_id)
                UserResponse.objects.update_or_create(
                    user=request.user,
                    question=question,
                    defaults={'response_text': response_text}
                )
        
        return Response({'success': True, 'message': 'Responses saved successfully'})
    
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
