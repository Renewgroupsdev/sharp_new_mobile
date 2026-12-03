import { ApiError } from '../../../core/api';
import {
  Assessment,
  AssessmentSettings,
  DEFAULT_ASSESSMENT_SETTINGS,
  Question,
  QuestionGroup,
} from '../model/assessment.types';

/**
 * true  = sample data kept in memory (no assessment API yet)
 * false = real API. Replace each mock branch below with an Api call, e.g.
 *           listAssessments -> Api.get(ENDPOINTS.ASSESSMENTS)
 *           listGroups      -> Api.get(ENDPOINTS.ASSESSMENT_GROUPS)
 *           listQuestions   -> Api.get(ENDPOINTS.ASSESSMENT_QUESTIONS)
 *           getSettings     -> Api.get(`${ENDPOINTS.ASSESSMENTS}/${id}/settings`)
 *           saveSettings    -> Api.put(`${ENDPOINTS.ASSESSMENTS}/${id}/settings`, settings)
 *           remove*         -> Api.delete(`${ENDPOINTS.ASSESSMENTS}/${id}`) (and the group / question twins)
 *         and map the server's fields to the types. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

let assessments: Assessment[] = [
  {
    id: '2',
    title: 'Module 1 Assessment: Email and presentation',
    course: 'Professional Communication Skills',
    module: 'Introductions and first impressions',
    topic: '',
    passPercent: 60,
    status: 'published',
    groupIds: ['g1'],
  },
  {
    id: '4',
    title: 'Assessment 1 - HTML basics',
    course: 'HTML5, CSS3 and JavaScript Foundations',
    module: 'Semantic HTML and page structure',
    topic: 'Html tag structure',
    passPercent: 60,
    status: 'published',
    groupIds: ['g1', 'g2'],
  },
  {
    id: '5',
    title: 'Leadership checkpoint',
    course: 'Leadership Basics',
    module: 'Leading a small team',
    topic: '',
    passPercent: 50,
    status: 'draft',
    groupIds: [],
  },
  {
    id: '6',
    title: 'Communication final test',
    course: 'Professional Communication Skills',
    module: 'Professional writing',
    topic: '',
    passPercent: 70,
    status: 'closed',
    groupIds: ['g2'],
  },
];

let groups: QuestionGroup[] = [
  { id: 'g1', name: 'Assessment qbank' },
  { id: 'g2', name: 'Web basics' },
  { id: 'g3', name: 'Leadership questions' },
];

let questions: Question[] = [
  {
    id: 'q1',
    groupId: 'g1',
    text: 'What is PHP?',
    type: 'multiple',
    marks: 1,
    options: [
      { text: 'A server-side scripting language', correct: true },
      { text: 'A database', correct: false },
      { text: 'A web browser', correct: false },
    ],
  },
  {
    id: 'q2',
    groupId: 'g1',
    text: 'Write a short email asking your mentor for a meeting.',
    type: 'long',
    marks: 5,
    options: [],
  },
  {
    id: 'q3',
    groupId: 'g2',
    text: 'HTML stands for Hyper Text Markup Language.',
    type: 'truefalse',
    marks: 1,
    options: [
      { text: 'True', correct: true },
      { text: 'False', correct: false },
    ],
  },
  {
    id: 'q4',
    groupId: 'g2',
    text: 'Which tag holds the main page heading?',
    type: 'single',
    marks: 1,
    options: [
      { text: '<h1>', correct: true },
      { text: '<p>', correct: false },
      { text: '<div>', correct: false },
    ],
  },
];

/** Saved settings per assessment id; an assessment with none gets its own groups as the default */
const settingsById: Record<string, AssessmentSettings> = {};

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

const notReady = () => new ApiError('unknown', 'Assessment API is not configured yet.');

const assessmentOrThrow = (id: string) => {
  const found = assessments.find(a => a.id === id);
  if (!found) {
    throw new ApiError('client', 'Assessment not found.', 404);
  }
  return found;
};

export const AssessmentService = {
  /** signal first, so it works directly with useApi() */
  listAssessments(signal?: AbortSignal): Promise<Assessment[]> {
    return USE_MOCK ? delay(() => [...assessments], signal, 600) : Promise.reject(notReady());
  },

  listGroups(signal?: AbortSignal): Promise<QuestionGroup[]> {
    return USE_MOCK ? delay(() => [...groups], signal, 450) : Promise.reject(notReady());
  },

  listQuestions(signal?: AbortSignal): Promise<Question[]> {
    return USE_MOCK ? delay(() => [...questions], signal, 450) : Promise.reject(notReady());
  },

  /** Settings of one assessment. signal first, id second, for useApi(). */
  getSettings(signal: AbortSignal | undefined, id: string): Promise<AssessmentSettings> {
    return USE_MOCK
      ? delay(
          () => {
            const a = assessmentOrThrow(id);
            // Pass % and groups always come from the assessment itself
            return {
              ...DEFAULT_ASSESSMENT_SETTINGS,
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

  saveSettings(id: string, settings: AssessmentSettings): Promise<AssessmentSettings> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const a = assessmentOrThrow(id);
      settingsById[id] = { ...settings };
      assessments = assessments.map(x =>
        x.id === id ? { ...a, passPercent: settings.passPercent, groupIds: settings.groupIds } : x,
      );
      return { ...settings };
    }, undefined, 500);
  },

  removeAssessment(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      assessmentOrThrow(id);
      assessments = assessments.filter(a => a.id !== id);
    }, undefined, 300);
  },

  /** A group still used by an assessment cannot be deleted */
  removeGroup(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const used = assessments.filter(a => a.groupIds.includes(id)).length;
      if (used > 0) {
        throw new ApiError(
          'client',
          `This group is used by ${used} assessment${used > 1 ? 's' : ''}. Remove it from them first.`,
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
