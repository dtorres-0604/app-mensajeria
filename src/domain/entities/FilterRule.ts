export type RuleField = 'sender' | 'body';
export type RulePatternType = 'text' | 'regex';

export type FilterRule = {
  id: string;
  name: string;
  field: RuleField;
  patternType: RulePatternType;
  pattern: string;
  isActive: boolean;
};
