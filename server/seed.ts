import { db } from './db';
import { users, exams, questions } from '@shared/schema';
import { scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString('hex')}.${salt}`;
}

async function seed() {
  console.log('Starting database seeding...');

  try {
    // Check if users already exist
    const existingUsers = await db.select().from(users);
    
    if (existingUsers.length > 0) {
      console.log('Database already seeded. Skipping...');
      return;
    }

    // Create admin user
    const adminHash = await hashPassword('password');
    const [admin] = await db.insert(users).values({
      username: 'admin',
      password: adminHash,
      fullName: 'Administrator',
      role: 'admin'
    }).returning();
    console.log('Created admin user:', admin.id);

    // Create student user
    const studentHash = await hashPassword('password');
    const [student] = await db.insert(users).values({
      username: 'student',
      password: studentHash,
      fullName: 'Test Student',
      role: 'student'
    }).returning();
    console.log('Created student user:', student.id);

    // Create sample exam
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1); // Tomorrow
    
    const endDate = new Date(startDate);
    endDate.setHours(endDate.getHours() + 3); // 3 hours later
    
    const [exam] = await db.insert(exams).values({
      title: 'Sample Mathematics Exam',
      description: 'This is a sample mathematics examination covering algebra and calculus',
      courseCode: 'MATH101',
      duration: 120, // 2 hours
      startTime: startDate,
      endTime: endDate,
      createdById: admin.id,
      status: 'scheduled',
      proctored: true,
      passingScore: 60
    }).returning();
    console.log('Created sample exam:', exam.id);

    // Create sample questions
    const sampleQuestions = [
      {
        examId: exam.id,
        questionText: 'What is the derivative of f(x) = x²?',
        questionType: 'single_choice',
        options: [
          { text: 'f\'(x) = x', isCorrect: false },
          { text: 'f\'(x) = 2x', isCorrect: true },
          { text: 'f\'(x) = 2', isCorrect: false },
          { text: 'f\'(x) = x²', isCorrect: false }
        ],
        correctAnswer: 'f\'(x) = 2x',
        points: 10
      },
      {
        examId: exam.id,
        questionText: 'Solve for x: 3x + 5 = 20',
        questionType: 'single_choice',
        options: [
          { text: 'x = 3', isCorrect: false },
          { text: 'x = 5', isCorrect: true },
          { text: 'x = 7', isCorrect: false },
          { text: 'x = 15', isCorrect: false }
        ],
        correctAnswer: 'x = 5',
        points: 10
      },
      {
        examId: exam.id,
        questionText: 'Which of the following are even numbers? Select all that apply.',
        questionType: 'multiple_choice',
        options: [
          { text: '2', isCorrect: true },
          { text: '3', isCorrect: false },
          { text: '4', isCorrect: true },
          { text: '5', isCorrect: false }
        ],
        correctAnswer: '2,4',
        points: 15
      },
      {
        examId: exam.id,
        questionText: 'Explain the Pythagorean theorem and provide an example.',
        questionType: 'short_answer',
        options: [],
        correctAnswer: null,
        points: 20
      }
    ];

    for (const question of sampleQuestions) {
      const [created] = await db.insert(questions).values({
        examId: question.examId,
        questionText: question.questionText,
        questionType: question.questionType,
        options: question.options,
        correctAnswer: question.correctAnswer,
        points: question.points
      }).returning();
      console.log(`Created question: ${created.id}`);
    }

    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

seed();