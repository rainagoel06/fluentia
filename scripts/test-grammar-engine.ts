import { check, score } from '../lib/grammar'
import { Issue } from '../lib/types'

async function runTests() {
  console.log('==================================================')
  console.log('FLUENTIA AI WRITING ENGINE TEST SUITE')
  console.log('==================================================\n')

  let passed = 0
  let failed = 0

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`[PASS] ${testName}`)
      passed++
    } else {
      console.error(`[FAIL] ${testName}`)
      if (detail) console.error(`       Detail: ${detail}`)
      failed++
    }
  }

  // Test 1: Zero False Positive Policy on Perfectly Correct Text
  const perfectTexts = [
    'The quick brown fox jumps over the lazy dog.',
    'She has been working as a senior software engineer at Google since 2018.',
    'Although it was raining heavily, they decided to go for a walk in the park.',
    'The report provides a thorough analysis of current market trends and future growth projections.'
  ]

  for (let i = 0; i < perfectTexts.length; i++) {
    const text = perfectTexts[i]
    const localIssues = check(text)
    assert(
      localIssues.length === 0,
      `Zero False Positive Test #${i + 1}`,
      `Expected 0 issues for correct text, found ${localIssues.length}: ${JSON.stringify(localIssues)}`
    )
  }

  // Test 2: Error Detection on Intentional Grammar Mistakes
  const errorTestCases = [
    { text: 'She go to the market yesterday.', expectedCategory: 'agreement' },
    { text: 'I recieved a letter from the goverment.', expectedCategory: 'spelling' },
    { text: 'He is a honest man.', expectedCategory: 'article' },
    { text: 'In order to succeed we must work hard.', expectedCategory: 'clarity' },
    { text: 'The book book was very interesting.', expectedCategory: 'sentence_structure' }
  ]

  for (let i = 0; i < errorTestCases.length; i++) {
    const { text, expectedCategory } = errorTestCases[i]
    const localIssues = check(text)
    assert(
      localIssues.length > 0,
      `Error Detection Test #${i + 1}: "${text}"`,
      `Expected issues detected, got ${localIssues.length}`
    )
    if (localIssues.length > 0) {
      const issue = localIssues[0]
      assert(
        text.substring(issue.start, issue.end) === issue.original,
        `Offset Precision Test #${i + 1}: "${issue.original}"`,
        `Extracted substring "${text.substring(issue.start, issue.end)}" !== original "${issue.original}"`
      )
    }
  }

  // Test 3: Score Engine Calculation
  const emptyScore = score('', [])
  assert(emptyScore.total === 0, 'Empty text score is 0')

  const cleanScore = score('This is a completely clean sentence without any errors.', [])
  assert(cleanScore.total === 100, 'Clean text score is 100')

  console.log('\n==================================================')
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`)
  console.log('==================================================')

  if (failed > 0) {
    process.exit(1)
  }
}

runTests().catch(err => {
  console.error('Test execution error:', err)
  process.exit(1)
})
