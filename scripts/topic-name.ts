import { TOPICS_TR } from '@i18n/quiz-questions-tr';
export const topicName = (topic: string): string => {
  const tr = (TOPICS_TR as Record<string, string>)[topic] ?? topic;
  return tr.replace(/^A2 · (LGS|9\. sınıf|Grade 9) · /, '');
};
