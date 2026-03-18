import { FilterRule } from '../entities/FilterRule';
import { SmsMessage } from '../entities/SmsMessage';

export class RuleMatcher {
  matches(rule: FilterRule, sms: SmsMessage): boolean {
    const targetValue = rule.field === 'sender' ? sms.sender : sms.body;

    if (rule.patternType === 'text') {
      return targetValue.toLowerCase().includes(rule.pattern.toLowerCase());
    }

    try {
      const regex = new RegExp(rule.pattern, 'i');
      return regex.test(targetValue);
    } catch {
      return false;
    }
  }

  matchesAnyActiveRule(rules: FilterRule[], sms: SmsMessage): boolean {
    return rules.some((rule) => rule.isActive && this.matches(rule, sms));
  }
}
