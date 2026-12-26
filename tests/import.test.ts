import { describe, expect, it } from 'vitest';
import { parseAndValidateResourceRows } from '@/lib/import';

describe('CSV resource import parser', () => {
  it('normalizes CS&IT and AI&DS, skips duplicate rows, and reports bad rows with line numbers', () => {
    const csv = [
      'title,description,branches,year,semester,subject,subject_code,resource_type,external_url',
      'OS Notes,Unit 1,"CS&IT|AI&DS",2,4,Operating Systems,22CS2205,notes,https://drive.google.com/file/d/os1/view',
      'OS Notes,Unit 1 dup,"csit",2,4,Operating Systems,22CS2205,notes,https://drive.google.com/file/d/os1/view',
      'Bad Sem,Wrong sem,CSE,1,7,Maths,22MT1001,notes,https://drive.google.com/file/d/m1/view',
      'Bad URL,Insecure,CSE,1,1,CTSD,22SC1101,notes,http://example.com/file.pdf',
      'Bad Branch,Unknown,BBA,1,1,Accounts,22BB1001,notes,https://drive.google.com/file/d/b1/view',
    ].join('\n');

    const result = parseAndValidateResourceRows(csv);
    expect(result.valid).toHaveLength(1);
    expect(result.valid[0]?.branches).toEqual(['csit', 'aids']);
    expect(result.valid[0]?.subjectSlug).toBe('operating-systems');
    expect(result.duplicatesSkipped).toBe(1);
    expect(result.errors.map((e) => e.line)).toEqual([4, 5, 6]);
  });
});
