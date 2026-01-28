import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  Star, 
  Clock, 
  ExternalLink,
  BookOpen,
  Play,
  Plus,
  Heart,
  Upload,
  FileText,
  X
} from "lucide-react";

type Course = {
  id: string;
  title: string;
  provider: string;
  url: string;
  skills: string[];
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  rating: number;
  price: string;
  isFree: boolean;
  thumbnail?: string;
  description: string;
};

const COURSE_CATALOG: Course[] = [
  { 
    id: '1', 
    title: 'React for Beginners', 
    provider: 'Coursera', 
    url: 'https://coursera.org', 
    skills: ['react', 'javascript', 'frontend'], 
    level: 'Beginner',
    duration: '12h',
    rating: 4.8,
    price: 'Free',
    isFree: true,
    description: 'Learn React from scratch with hands-on projects and real-world examples.'
  },
  { 
    id: '2', 
    title: 'Advanced React Patterns', 
    provider: 'Udemy', 
    url: 'https://udemy.com', 
    skills: ['react', 'hooks', 'performance'], 
    level: 'Advanced',
    duration: '15h',
    rating: 4.9,
    price: '$89.99',
    isFree: false,
    description: 'Master advanced React patterns and optimization techniques.'
  },
  { 
    id: '3', 
    title: 'Data Structures in Python', 
    provider: 'edX', 
    url: 'https://edx.org', 
    skills: ['python', 'algorithms'], 
    level: 'Intermediate',
    duration: '8h',
    rating: 4.7,
    price: 'Free',
    isFree: true,
    description: 'Comprehensive guide to data structures and algorithms in Python.'
  },
  { 
    id: '4', 
    title: 'Machine Learning Foundations', 
    provider: 'Coursera', 
    url: 'https://coursera.org', 
    skills: ['ml', 'python'], 
    level: 'Beginner',
    duration: '20h',
    rating: 4.6,
    price: '$49.99',
    isFree: false,
    description: 'Introduction to machine learning concepts and applications.'
  },
  { 
    id: '5', 
    title: 'DevOps Essentials', 
    provider: 'Udacity', 
    url: 'https://udacity.com', 
    skills: ['devops', 'ci/cd', 'docker'], 
    level: 'Intermediate',
    duration: '16h',
    rating: 4.5,
    price: 'Free',
    isFree: true,
    description: 'Learn DevOps practices and tools for modern software development.'
  },
  { 
    id: '6', 
    title: 'AWS Cloud Practitioner', 
    provider: 'AWS Training', 
    url: 'https://aws.amazon.com', 
    skills: ['aws', 'cloud', 'certification'], 
    level: 'Beginner',
    duration: '10h',
    rating: 4.8,
    price: 'Free',
    isFree: true,
    description: 'Prepare for the AWS Cloud Practitioner certification exam.'
  },
];

const JOB_TO_SKILLS: Record<string, string[]> = {
  'frontend_developer': ['react', 'javascript', 'frontend', 'hooks'],
  'backend_developer': ['python', 'algorithms', 'docker', 'aws'],
  'ml_engineer': ['ml', 'python', 'algorithms'],
  'devops_engineer': ['devops', 'ci/cd', 'docker', 'aws'],
  'data_scientist': ['python', 'ml', 'algorithms'],
  'fullstack_developer': ['react', 'javascript', 'python', 'docker'],
};

export default function CourseRecommendations() {
  const [job, setJob] = useState('frontend_developer');
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFreeOnly, setShowFreeOnly] = useState(false);
  const [savedCourses, setSavedCourses] = useState<string[]>([]);
  const [uploadedCV, setUploadedCV] = useState<File | null>(null);
  const [targetJob, setTargetJob] = useState('');
  const [showCVUpload, setShowCVUpload] = useState(false);

  const recommended = useMemo(() => {
    const skills = JOB_TO_SKILLS[job] ?? [];
    let list = COURSE_CATALOG.filter(c => 
      c.skills.some(s => skills.includes(s)) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    if (level !== 'All') list = list.filter(c => c.level === level);
    if (showFreeOnly) list = list.filter(c => c.isFree);
    
    return list;
  }, [job, level, searchQuery, showFreeOnly]);

  const handleSaveCourse = (courseId: string) => {
    setSavedCourses(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleEnrollCourse = (course: Course) => {
    console.log('Enrolling in course:', course.title);
    // In a real app, this would redirect to the course or handle enrollment
    window.open(course.url, '_blank');
  };

  const handleCVUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedCV(file);
    }
  };

  const removeCV = () => {
    setUploadedCV(null);
  };

  const analyzeCV = () => {
    if (uploadedCV && targetJob) {
      console.log('Analyzing CV for job:', targetJob);
      // In a real app, this would send the CV to an AI service for analysis
      // and return personalized course recommendations
      alert('CV analysis complete! Personalized recommendations will be shown below.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Course Recommendations</h1>
        <p className="text-slate-300 text-balance">
          Get personalized course suggestions based on your career goals and skill gaps.
        </p>
      </div>

      {/* CV Upload Section */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-400" />
            <span>Upload CV for Personalized Recommendations</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Target Job Position
              </label>
              <Input
                placeholder="e.g., Senior Frontend Developer"
                value={targetJob}
                onChange={(e) => setTargetJob(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Upload CV (PDF, DOC, DOCX)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleCVUpload}
                  className="hidden"
                  id="cv-upload"
                />
                <label
                  htmlFor="cv-upload"
                  className="flex items-center space-x-2 px-4 py-2 bg-slate-700 border border-slate-600 rounded-md cursor-pointer hover:bg-slate-600 transition-colors"
                >
                  <Upload className="h-4 w-4 text-blue-400" />
                  <span className="text-slate-300">
                    {uploadedCV ? uploadedCV.name : 'Choose File'}
                  </span>
                </label>
                {uploadedCV && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={removeCV}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
          <Button
            onClick={analyzeCV}
            disabled={!uploadedCV || !targetJob}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Analyze CV & Get Recommendations
          </Button>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">Target Job</label>
              <Select value={job} onValueChange={setJob}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue placeholder="Select job role" />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600 z-50">
                  <SelectItem value="frontend_developer" className="text-white hover:bg-slate-600">Frontend Developer</SelectItem>
                  <SelectItem value="backend_developer" className="text-white hover:bg-slate-600">Backend Developer</SelectItem>
                  <SelectItem value="ml_engineer" className="text-white hover:bg-slate-600">ML Engineer</SelectItem>
                  <SelectItem value="devops_engineer" className="text-white hover:bg-slate-600">DevOps Engineer</SelectItem>
                  <SelectItem value="data_scientist" className="text-white hover:bg-slate-600">Data Scientist</SelectItem>
                  <SelectItem value="fullstack_developer" className="text-white hover:bg-slate-600">Full Stack Developer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">Level</label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600 z-50">
                  <SelectItem value="All" className="text-white hover:bg-slate-600">All Levels</SelectItem>
                  <SelectItem value="Beginner" className="text-white hover:bg-slate-600">Beginner</SelectItem>
                  <SelectItem value="Intermediate" className="text-white hover:bg-slate-600">Intermediate</SelectItem>
                  <SelectItem value="Advanced" className="text-white hover:bg-slate-600">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                />
              </div>
            </div>

            <div className="flex items-end">
              <Button
                variant={showFreeOnly ? "default" : "outline"}
                onClick={() => setShowFreeOnly(!showFreeOnly)}
                className={`w-full ${
                  showFreeOnly 
                    ? "bg-blue-600 hover:bg-blue-700 text-white" 
                    : "bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
                }`}
              >
                <Filter className="h-4 w-4 mr-2" />
                {showFreeOnly ? "Show All" : "Free Only"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-slate-300">
          {recommended.length} courses found for {JOB_TO_SKILLS[job]?.join(', ') || 'your selected criteria'}
        </p>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-slate-300">Saved:</span>
          <Badge variant="secondary" className="bg-slate-700 text-slate-300">{savedCourses.length}</Badge>
        </div>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommended.map((course) => (
          <Card key={course.id} className="hover:shadow-lg transition-shadow bg-slate-800 border-slate-700">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg mb-1 text-white">{course.title}</CardTitle>
                  <p className="text-sm text-slate-400">{course.provider}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSaveCourse(course.id)}
                  className="text-slate-400 hover:text-red-400"
                >
                  <Heart className={`h-4 w-4 ${savedCourses.includes(course.id) ? 'fill-red-500 text-red-500' : ''}`} />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-300 line-clamp-2">
                {course.description}
              </p>

              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Badge 
                    variant={course.level === 'Beginner' ? 'default' : course.level === 'Intermediate' ? 'secondary' : 'destructive'}
                    className={
                      course.level === 'Beginner' 
                        ? 'bg-green-600 text-white' 
                        : course.level === 'Intermediate' 
                        ? 'bg-yellow-600 text-white' 
                        : 'bg-red-600 text-white'
                    }
                  >
                    {course.level}
                  </Badge>
                </div>
                <div className="flex items-center space-x-1 text-slate-300">
                  <Clock className="h-3 w-3" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center space-x-1 text-slate-300">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>{course.rating}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {course.skills.map((skill) => (
                  <Badge key={skill} variant="outline" className="text-xs bg-slate-700 border-slate-600 text-slate-300">
                    {skill}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`font-semibold ${course.isFree ? 'text-green-400' : 'text-blue-400'}`}>
                    {course.price}
                  </span>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleEnrollCourse(course)}
                  className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Play className="h-3 w-3" />
                  <span>Start</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {recommended.length === 0 && (
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-12 text-center">
            <BookOpen className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-white">No courses found</h3>
            <p className="text-slate-300 mb-4">
              Try adjusting your filters or search terms to find more courses.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setLevel('All');
                setShowFreeOnly(false);
              }}
              className="bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Saved Courses Section */}
      {savedCourses.length > 0 && (
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-white">
              <Heart className="h-5 w-5 text-red-500" />
              <span>Saved Courses ({savedCourses.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {COURSE_CATALOG.filter(course => savedCourses.includes(course.id)).map((course) => (
                <div key={course.id} className="flex items-center space-x-3 p-3 border border-slate-600 rounded-lg bg-slate-700">
                  <div className="flex-1">
                    <h4 className="font-medium text-sm text-white">{course.title}</h4>
                    <p className="text-xs text-slate-400">{course.provider}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEnrollCourse(course)}
                      className="bg-slate-600 border-slate-500 text-slate-300 hover:bg-slate-500"
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleSaveCourse(course.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Heart className="h-3 w-3 fill-red-500 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
