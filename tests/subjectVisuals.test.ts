import { describe, expect, it } from 'vitest';
import { getSubjectCategory, getSubjectVisual } from '@/lib/subjectVisuals';

describe('subject visuals mapping', () => {
  it('maps real KL University subjects to distinct categories and labels', () => {
    expect(
      getSubjectCategory({
        name: 'Linear Algebra & Calculus for Engineers',
        code: '25MT1001',
        slug: 'linear-algebra-calculus-for-engineers',
      })
    ).toBe('math');

    expect(
      getSubjectCategory({
        name: 'ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING',
        code: '25AD2102',
        slug: 'artificial-intelligence-and-machine-learning',
      })
    ).toBe('ai');

    expect(
      getSubjectCategory({
        name: 'OBJECT ORIENTED PROGRAMMING USING JAVA',
        code: '25SC2006',
        slug: 'object-oriented-programming-using-java',
      })
    ).toBe('code');

    expect(
      getSubjectVisual({
        name: 'FRONT END DEVELOPMENT FRAMEWORKS FOR WEB APPLICATIONS',
        code: '25CS2101',
        slug: 'front-end-development-frameworks-for-web-applications',
      })
    ).toMatchObject({ category: 'web', shortLabel: 'Front End Dev' });

    expect(
      getSubjectVisual({
        name: 'DATABASE MANAGEMENT SYSTEMS',
        code: '25AD2101',
        slug: 'database-management-systems',
      })
    ).toMatchObject({ category: 'data', shortLabel: 'DBMS' });
  });
});
