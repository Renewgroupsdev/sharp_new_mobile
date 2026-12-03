import { ApiError } from '../../../core/api';
import {
  Quiz,
  QuizSettings,
  DEFAULT_QUIZ_SETTINGS,
  Question,
  QuestionGroup,
} from '../model/quiz.types';

/**
 * true  = sample data kept in memory (no quiz API yet)
 * false = real API. Replace each mock branch below with an Api call, e.g.
 *           listQuizzes -> Api.get(ENDPOINTS.QUIZZES)
 *           listGroups      -> Api.get(ENDPOINTS.QUIZ_GROUPS)
 *           listQuestions   -> Api.get(ENDPOINTS.QUIZ_QUESTIONS)
 *           getSettings     -> Api.get(`${ENDPOINTS.QUIZZES}/${id}/settings`)
 *           saveSettings    -> Api.put(`${ENDPOINTS.QUIZZES}/${id}/settings`, settings)
 *           remove*         -> Api.delete(`${ENDPOINTS.QUIZZES}/${id}`) (and the group / question twins)
 *         and map the server's fields to the types. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

let quizzes: Quiz[] = [
  {
    id: '3',
    title: 'Module 1 Quiz: Introductions',
    course: 'Professional Communication Skills',
    module: 'Introductions and first impressions',
    topic: 'Introducing yourself',
    passPercent: 60,
    status: 'published',
    groupIds: ['g1'],
  },
  {
    id: '6',
    title: 'Web development fundamental Quiz',
    course: 'HTML5, CSS3 and JavaScript Foundations',
    module: 'JavaScript variables and functions',
    topic: '',
    passPercent: 50,
    status: 'published',
    groupIds: ['g2'],
  },
];

let groups: QuestionGroup[] = [
  { id: 'g1', name: 'Module 1 quiz questions' },
  { id: 'g2', name: 'Web Development Fundamentals' },
];

const choice = (
  id: string,
  groupId: string,
  text: string,
  marks: number,
  right: string,
  wrong: string[],
): Question => ({
  id,
  groupId,
  text,
  type: 'single',
  marks,
  options: [{ text: right, correct: true }, ...wrong.map(w => ({ text: w, correct: false }))],
});

// Module 1 group: 6 questions, 17 marks. Web group: 5 questions, 10 marks.
let questions: Question[] = [
  choice('q1', 'g1', 'What is the best way to start a first conversation?', 3, 'Greet and introduce yourself', ['Ask for a favour', 'Wait silently']),
  choice('q2', 'g1', 'How long should a self-introduction be?', 3, 'About 30 to 60 seconds', ['10 minutes', 'One word']),
  choice('q3', 'g1', 'Which body language shows confidence?', 3, 'Eye contact and a steady voice', ['Looking at the floor', 'Crossed arms']),
  choice('q4', 'g1', 'What should an email subject line be?', 3, 'Short and clear', ['Empty', 'All capital letters']),
  choice('q5', 'g1', 'Who should you thank at the end of a talk?', 3, 'The audience', ['Nobody', 'Only the host']),
  {
    id: 'q6',
    groupId: 'g1',
    text: 'Write two lines introducing yourself to a new mentor.',
    type: 'long',
    marks: 2,
    options: [],
  },
  choice('q7', 'g2', 'Which keyword declares a variable that can change?', 2, 'let', ['const', 'final']),
  choice('q8', 'g2', 'Which symbol starts a single-line comment in JavaScript?', 2, '//', ['<!--', '#']),
  {
    id: 'q9',
    groupId: 'g2',
    text: 'A function can return a value.',
    type: 'truefalse',
    marks: 2,
    options: [
      { text: 'True', correct: true },
      { text: 'False', correct: false },
    ],
  },
  choice('q10', 'g2', 'Which tag runs JavaScript in HTML?', 2, '<script>', ['<js>', '<code>']),
  choice('q11', 'g2', 'What does console.log do?', 2, 'Prints a message to the console', ['Deletes a file', 'Stops the page']),
];

/** Saved settings per quiz id; a quiz with none gets its own groups as the default */
const settingsById: Record<string, QuizSettings> = {};

const delay = <T>(value: () => T, signal?: AbortSignal, ms = 400) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      try {
        resolve(value());
      } catch (e) {
        reject(e);
      }
    }, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled.'));
    });
  });

const notReady = () => new ApiError('unknown', 'Quiz API is not configured yet.');

const quizOrThrow = (id: string) => {
  const found = quizzes.find(a => a.id === id);
  if (!found) {
    throw new ApiError('client', 'Quiz not found.', 404);
  }
  return found;
};

export const QuizService = {
  /** signal first, so it works directly with useApi() */
  listQuizzes(signal?: AbortSignal): Promise<Quiz[]> {
    return USE_MOCK ? delay(() => [...quizzes], signal, 600) : Promise.reject(notReady());
  },

  listGroups(signal?: AbortSignal): Promise<QuestionGroup[]> {
    return USE_MOCK ? delay(() => [...groups], signal, 450) : Promise.reject(notReady());
  },

  listQuestions(signal?: AbortSignal): Promise<Question[]> {
    return USE_MOCK ? delay(() => [...questions], signal, 450) : Promise.reject(notReady());
  },

  /** Settings of one quiz. signal first, id second, for useApi(). */
  getSettings(signal: AbortSignal | undefined, id: string): Promise<QuizSettings> {
    return USE_MOCK
      ? delay(
          () => {
            const a = quizOrThrow(id);
            // Pass % and groups always come from the quiz itself
            return {
              ...DEFAULT_QUIZ_SETTINGS,
              ...settingsById[id],
              groupIds: a.groupIds,
              passPercent: a.passPercent,
            };
          },
          signal,
          350,
        )
      : Promise.reject(notReady());
  },

  saveSettings(id: string, settings: QuizSettings): Promise<QuizSettings> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const a = quizOrThrow(id);
      settingsById[id] = { ...settings };
      quizzes = quizzes.map(x =>
        x.id === id ? { ...a, passPercent: settings.passPercent, groupIds: settings.groupIds } : x,
      );
      return { ...settings };
    }, undefined, 500);
  },

  removeQuiz(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      quizOrThrow(id);
      quizzes = quizzes.filter(a => a.id !== id);
    }, undefined, 300);
  },

  /** A group still used by a quiz cannot be deleted */
  removeGroup(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const used = quizzes.filter(a => a.groupIds.includes(id)).length;
      if (used > 0) {
        throw new ApiError(
          'client',
          `This group is used by ${used} quiz${used > 1 ? 's' : ''}. Remove it from them first.`,
        );
      }
      groups = groups.filter(g => g.id !== id);
      questions = questions.filter(q => q.groupId !== id);
    }, undefined, 300);
  },

  removeQuestion(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      questions = questions.filter(q => q.id !== id);
    }, undefined, 300);
  },
};
