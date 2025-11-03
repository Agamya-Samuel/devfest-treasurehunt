// Answer validation utilities
import { IQuestion } from '../models/Question';

export class AnswerValidator {
  /**
   * Validate a user's answer against a question's answer specification
   * @param answer User's answer
   * @param question Question with answer specification
   * @returns Boolean indicating if answer is correct
   */
  static validateAnswer(answer: string, question: IQuestion): boolean {
    const { answerSpec } = question;
    
    switch (answerSpec.type) {
      case 'exact':
        return answer.trim().toLowerCase() === answerSpec.value.trim().toLowerCase();
      
      case 'regex':
        try {
          const regex = new RegExp(answerSpec.value, 'i');
          return regex.test(answer);
        } catch (error) {
          console.error('Invalid regex in question:', answerSpec.value, error);
          return false;
        }
      
      case 'custom':
        // For custom validation, we would call a specific validation function
        // For now, we'll just do an exact match
        return answer.trim().toLowerCase() === answerSpec.value.trim().toLowerCase();
      
      default:
        console.warn('Unknown answer spec type:', answerSpec.type);
        return false;
    }
  }
  
  /**
   * Normalize an answer for comparison
   * @param answer Answer to normalize
   * @returns Normalized answer
   */
  static normalizeAnswer(answer: string): string {
    return answer.trim().toLowerCase();
  }
}