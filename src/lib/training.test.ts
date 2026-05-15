import { describe, expect, it } from "vitest";

import {
  calculateResults,
  evaluateThinkingNotes,
  getAllQuestions,
  getBandForPercent,
  getRecommendedLesson,
  guidedFlowSteps,
  skillLabels,
  trainingData,
  type AnswerRecord,
} from "./training";

describe("training data", () => {
  it("ships the five requested mock tests with 32 total questions", () => {
    expect(trainingData.mockTests).toHaveLength(5);
    expect(trainingData.mockTests.map((test) => test.title)).toEqual([
      "Facts, Assumptions and Unknowns",
      "Process of Elimination",
      "Reverse Engineering",
      "Links, Groups and Patterns",
      "Full Problem Solving Simulation",
    ]);
    expect(
      trainingData.mockTests.reduce((total, test) => total + test.questions.length, 0),
    ).toBe(32);
  });

  it("covers every dashboard skill in the lessons and questions", () => {
    const lessonSkills = new Set(
      trainingData.modules.flatMap((module) =>
        module.lessons.map((lesson) => lesson.skill),
      ),
    );
    const questionSkills = new Set(
      trainingData.mockTests.flatMap((test) =>
        test.questions.flatMap((question) => question.skills),
      ),
    );

    expect(Object.keys(skillLabels)).toEqual([
      "factDiscipline",
      "assumptionControl",
      "elimination",
      "patternGrouping",
      "testSelection",
    ]);

    for (const skill of Object.keys(skillLabels)) {
      expect(lessonSkills.has(skill)).toBe(true);
      expect(questionSkills.has(skill)).toBe(true);
    }
  });

  it("frames sorting labels by reasoning role instead of ambiguous possibility wording", () => {
    const coldFoodDrill = trainingData.sortingDrills.find(
      (drill) => drill.id === "sort_003",
    );

    expect(coldFoodDrill).toBeDefined();
    expect(coldFoodDrill?.statements).toEqual([
      expect.objectContaining({
        text: "All three cold orders used the same driver.",
        label: "fact",
      }),
      expect.objectContaining({
        text: "The chef has stopped caring, so the kitchen is the problem.",
        label: "assumedTrue",
      }),
      expect.objectContaining({
        text: "The delivery route may be causing heat loss.",
        label: "testablePossibility",
      }),
      expect.objectContaining({
        text: "The menu font should be changed.",
        label: "irrelevant",
      }),
    ]);
  });

  it("defines one ordered guided flow for first-time users", () => {
    expect(guidedFlowSteps.map((step) => step.id)).toEqual([
      "orient",
      "sort",
      "solve",
      "review",
      "test",
    ]);
    expect(guidedFlowSteps[0].title).toBe("Understand the method");
    expect(guidedFlowSteps[2].title).toBe("Solve one scenario");
  });
});

describe("calculateResults", () => {
  it("scores totals, skill breakdowns, confidence calibration and recommendations", () => {
    const records: AnswerRecord[] = [
      {
        questionId: "mt1_q1",
        selectedOptionId: "B",
        correctOptionId: "B",
        confidence: 4,
        skills: ["factDiscipline", "assumptionControl"],
      },
      {
        questionId: "mt2_q2",
        selectedOptionId: "C",
        correctOptionId: "C",
        confidence: 5,
        skills: ["elimination"],
      },
      {
        questionId: "mt4_q1",
        selectedOptionId: "B",
        correctOptionId: "A",
        confidence: 5,
        skills: ["patternGrouping"],
      },
    ];

    const results = calculateResults(records);

    expect(results.totalQuestions).toBe(3);
    expect(results.correctAnswers).toBe(2);
    expect(results.percent).toBe(67);
    expect(results.band.label).toBe("Structured thinker");
    expect(results.strongestSkill?.skill).toBe("factDiscipline");
    expect(results.weakestSkill?.skill).toBe("patternGrouping");
    expect(results.confidentWrong).toBe(1);
    expect(results.recommendedLesson.id).toBe("arrange");
  });

  it("returns a neutral result when no questions have been answered", () => {
    const results = calculateResults([]);

    expect(results.totalQuestions).toBe(0);
    expect(results.correctAnswers).toBe(0);
    expect(results.percent).toBe(0);
    expect(results.band.label).toBe("Reactive thinker");
    expect(results.strongestSkill).toBeNull();
    expect(results.weakestSkill).toBeNull();
    expect(results.recommendedLesson.id).toBe("clarify");
  });
});

describe("getBandForPercent", () => {
  it("maps performance percentages to the five product bands", () => {
    expect(getBandForPercent(39).label).toBe("Reactive thinker");
    expect(getBandForPercent(40).label).toBe("Developing thinker");
    expect(getBandForPercent(60).label).toBe("Structured thinker");
    expect(getBandForPercent(75).label).toBe("Strong problem solver");
    expect(getBandForPercent(90).label).toBe("Investigator level");
  });
});

describe("getRecommendedLesson", () => {
  it("recommends the lesson mapped to the weakest skill", () => {
    expect(getRecommendedLesson("testSelection").id).toBe("reverse");
    expect(getRecommendedLesson("assumptionControl").id).toBe("list");
  });
});

describe("evaluateThinkingNotes", () => {
  it("recognises a stated fact and an unsupported assumption for the current question", () => {
    const question = getAllQuestions().find((item) => item.id === "bank_001");

    expect(question).toBeDefined();

    const feedback = evaluateThinkingNotes(
      question!,
      "They did not reply by midnight.",
      "They are annoyed with me.",
    );

    expect(feedback.fact.status).toBe("recognized");
    expect(feedback.assumption.status).toBe("recognized");
  });

  it("flags text that is not supported by the scenario as a weak fact", () => {
    const question = getAllQuestions().find((item) => item.id === "bank_001");
    const feedback = evaluateThinkingNotes(
      question!,
      "They are annoyed with me.",
      "They are annoyed with me.",
    );

    expect(feedback.fact.status).toBe("needsReview");
    expect(feedback.assumption.status).toBe("recognized");
  });

  it("flags stated evidence when it is entered as the assumption to avoid", () => {
    const question = getAllQuestions().find((item) => item.id === "bank_001");
    const feedback = evaluateThinkingNotes(
      question!,
      "They usually reply quickly.",
      "They had an early shift the next morning.",
    );

    expect(feedback.fact.status).toBe("recognized");
    expect(feedback.assumption.status).toBe("needsReview");
  });
});
