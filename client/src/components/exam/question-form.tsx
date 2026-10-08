import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Trash2, Plus, Save } from 'lucide-react';

// Form schema
const questionSchema = z.object({
  questionText: z.string().min(1, "Question text is required"),
  questionType: z.enum(["multiple_choice", "single_choice", "short_answer"]),
  correctAnswer: z.string().optional(),
  points: z.coerce.number().min(1, "Points must be at least 1"),
});

type QuestionFormData = z.infer<typeof questionSchema>;

type OptionType = {
  text: string;
  isCorrect: boolean;
};

type QuestionFormProps = {
  onAddQuestion: (question: any) => void;
  initialData?: any;
};

export default function QuestionForm({ onAddQuestion, initialData }: QuestionFormProps) {
  const [options, setOptions] = useState<OptionType[]>(initialData?.options || []);
  const [newOption, setNewOption] = useState('');
  
  // Initialize form
  const form = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      questionText: initialData?.questionText || '',
      questionType: initialData?.questionType || 'multiple_choice',
      correctAnswer: initialData?.correctAnswer || '',
      points: initialData?.points || 1,
    },
  });
  
  const questionType = form.watch('questionType');
  
  // Add a new option
  const addOption = () => {
    if (!newOption.trim()) return;
    
    setOptions([...options, { text: newOption, isCorrect: false }]);
    setNewOption('');
  };
  
  // Remove an option
  const removeOption = (index: number) => {
    const newOptions = [...options];
    newOptions.splice(index, 1);
    setOptions(newOptions);
  };
  
  // Toggle an option as correct
  const toggleOption = (index: number) => {
    const newOptions = [...options];
    
    if (questionType === 'single_choice') {
      // For single choice, only one option can be correct
      newOptions.forEach((opt, i) => {
        opt.isCorrect = i === index;
      });
    } else {
      // For multiple choice, toggle the current one
      newOptions[index].isCorrect = !newOptions[index].isCorrect;
    }
    
    setOptions(newOptions);
  };
  
  // Submit the form
  const onSubmit = (data: QuestionFormData) => {
    // For choice questions, ensure we have options
    if ((data.questionType === 'multiple_choice' || data.questionType === 'single_choice') && options.length < 2) {
      form.setError("questionType", {
        type: "manual",
        message: "Add at least two options for a choice question",
      });
      return;
    }
    
    // For choice questions, ensure at least one option is marked as correct
    if ((data.questionType === 'multiple_choice' || data.questionType === 'single_choice') && 
        !options.some(opt => opt.isCorrect)) {
      form.setError("questionType", {
        type: "manual",
        message: "Mark at least one option as correct",
      });
      return;
    }
    
    // For short answer, ensure we have a correct answer
    if (data.questionType === 'short_answer' && !data.correctAnswer) {
      form.setError("correctAnswer", {
        type: "manual",
        message: "Provide a correct answer for the short answer question",
      });
      return;
    }
    
    // Create the question object
    const question = {
      ...data,
      options: (data.questionType === 'multiple_choice' || data.questionType === 'single_choice') 
        ? options 
        : undefined,
    };
    
    // Send it to the parent component
    onAddQuestion(question);
    
    // Reset form
    form.reset({
      questionText: '',
      questionType: 'multiple_choice',
      correctAnswer: '',
      points: 1,
    });
    setOptions([]);
  };
  
  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4">Add Question</h3>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="questionText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Question Text</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter your question here..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="questionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Question Type</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select question type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="multiple_choice">Multiple Choice (multiple answers)</SelectItem>
                        <SelectItem value="single_choice">Single Choice (one answer)</SelectItem>
                        <SelectItem value="short_answer">Short Answer</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select the type of question you want to create
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="points"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Points</FormLabel>
                    <FormControl>
                      <Input type="number" min="1" {...field} />
                    </FormControl>
                    <FormDescription>
                      Points awarded for this question
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Options section for multiple/single choice questions */}
            {(questionType === 'multiple_choice' || questionType === 'single_choice') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Options</h4>
                  <p className="text-sm text-neutral-500">
                    {questionType === 'multiple_choice' 
                      ? 'Students can select multiple answers' 
                      : 'Students can select only one answer'}
                  </p>
                </div>
                
                {/* List of added options */}
                {options.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {options.map((option, index) => (
                      <div key={index} className="flex items-center space-x-2 p-2 border rounded-md bg-neutral-50">
                        {questionType === 'multiple_choice' ? (
                          <Checkbox
                            checked={option.isCorrect}
                            onCheckedChange={() => toggleOption(index)}
                            id={`option-${index}`}
                          />
                        ) : (
                          <RadioGroup value={option.isCorrect ? index.toString() : undefined}>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem
                                value={index.toString()}
                                id={`option-${index}`}
                                checked={option.isCorrect}
                                onClick={() => toggleOption(index)}
                              />
                            </div>
                          </RadioGroup>
                        )}
                        <div className="flex-1">
                          <p>{option.text}</p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeOption(index)}
                          className="text-neutral-500 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Add new option */}
                <div className="flex space-x-2">
                  <Input
                    placeholder="Add a new option"
                    value={newOption}
                    onChange={(e) => setNewOption(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    onClick={addOption}
                    disabled={!newOption.trim()}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
                
                <p className="text-sm text-neutral-500 mt-2">
                  {questionType === 'multiple_choice'
                    ? 'Check the correct options using the checkboxes'
                    : 'Select the correct option using the radio button'}
                </p>
              </div>
            )}
            
            {/* Correct answer for short answer questions */}
            {questionType === 'short_answer' && (
              <FormField
                control={form.control}
                name="correctAnswer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correct Answer</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter the correct answer" {...field} />
                    </FormControl>
                    <FormDescription>
                      The answer that will be used for automated grading
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            <Button type="submit" className="mt-6">
              <Save className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
