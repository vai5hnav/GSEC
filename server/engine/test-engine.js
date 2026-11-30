import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractProfile } from './extractor.js';
import { evaluateEligibility } from './matcher.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemesPath = path.resolve(__dirname, '..', 'data', 'schemes.json');
const schemes = JSON.parse(fs.readFileSync(schemesPath, 'utf-8'));

async function runTests() {
  const results = [];

  function pass(name, detail) {
    results.push({ name, detail });
    console.log(`PASS: ${name} -> ${detail}`);
  }

  // 1a. Demo Scenario 1: Tamil Nadu Farmer
  {
    const msg = 'I am a farmer from Tamil Nadu and I own two acres of agricultural land.';
    const { updatedProfile, confirmFields } = await extractProfile(msg, 'en', {});
    assert.equal(updatedProfile.occupation, 'farmer');
    assert.equal(updatedProfile.state, 'Tamil Nadu');
    assert.equal(updatedProfile.landOwnership, 'owned');
    assert.equal(updatedProfile.landAcres, 2);
    assert.ok(confirmFields.includes('landAcres'));

    const evalRes = evaluateEligibility(updatedProfile, schemes, [], 'en');
    const ids = evalRes.matchedSchemes.map((s) => s.id);
    assert.ok(ids.includes('pm-kisan'));
    assert.ok(ids.includes('pm-fasal-bima'));
    assert.ok(ids.includes('tn-uzhavar-padhukappu'));
    assert.equal(
      evalRes.matchedSchemes.find((s) => s.id === 'pm-kisan').status,
      'likely_eligible'
    );
    assert.equal(
      evalRes.matchedSchemes.find((s) => s.id === 'tn-uzhavar-padhukappu').status,
      'needs_confirmation'
    );
    pass('Demo 1 (TN Farmer)', `Matched ${ids.length} schemes; pm-kisan likely_eligible`);
  }

  // 1b. Demo Scenario 2: Kerala Student
  {
    const msg = 'I am a college student from Kerala looking for scholarships.';
    const { updatedProfile } = await extractProfile(msg, 'en', {});
    assert.equal(updatedProfile.occupation, 'student');
    assert.equal(updatedProfile.isStudent, true);
    assert.equal(updatedProfile.state, 'Kerala');

    const evalRes = evaluateEligibility(updatedProfile, schemes, [], 'en');
    const ids = evalRes.matchedSchemes.map((s) => s.id);
    assert.ok(ids.includes('nsp-post-matric'));
    assert.ok(ids.includes('kerala-egrantz'));
    assert.ok(ids.includes('kerala-vidyasamunnathi'));
    assert.equal(evalRes.nextQuestion?.field, 'annualIncome');
    pass('Demo 2 (Kerala Student)', `Matched ${ids.length} schemes; nextQuestion=annualIncome`);
  }

  // 1c. Demo Scenario 3: Andhra Pradesh Senior Citizen
  {
    const msg = 'I am a 65 year old senior citizen from Andhra Pradesh looking for pension schemes.';
    const { updatedProfile, confirmFields } = await extractProfile(msg, 'en', {});
    assert.equal(updatedProfile.age, 65);
    assert.equal(updatedProfile.occupation, 'senior');
    assert.equal(updatedProfile.state, 'Andhra Pradesh');
    assert.ok(confirmFields.includes('age'));

    const evalRes = evaluateEligibility(updatedProfile, schemes, [], 'en');
    const ids = evalRes.matchedSchemes.map((s) => s.id);
    assert.ok(ids.includes('ignoaps-pension'));
    assert.ok(ids.includes('ap-ntr-bharosa'));
    pass('Demo 3 (AP Senior Citizen)', `Matched ${ids.length} schemes including IGNOAPS & NTR Bharosa`);
  }

  // 2. Tamil / Tanglish & Multilingual Extraction
  {
    const tanglish = 'Naan Tamil Nadu farmer, 2 acre land irukku, income 1.5 lakh';
    const res1 = await extractProfile(tanglish, 'ta', {});
    assert.equal(res1.updatedProfile.state, 'Tamil Nadu');
    assert.equal(res1.updatedProfile.occupation, 'farmer');
    assert.equal(res1.updatedProfile.landAcres, 2);
    assert.equal(res1.updatedProfile.landOwnership, 'owned');
    assert.equal(res1.updatedProfile.annualIncome, 150000);

    const tamil = 'என் வயது 65, ஆந்திர பிரதேசம்';
    const res2 = await extractProfile(tamil, 'ta', {});
    assert.equal(res2.updatedProfile.age, 65);
    assert.equal(res2.updatedProfile.state, 'Andhra Pradesh');

    const spokenTamil = 'நான் தமிழ்நாடு விவசாயி, ரெண்டு ஏக்கர் சொந்த நிலம் இருக்கு';
    const res3 = await extractProfile(spokenTamil, 'ta', {});
    assert.equal(res3.updatedProfile.state, 'Tamil Nadu');
    assert.equal(res3.updatedProfile.occupation, 'farmer');
    assert.equal(res3.updatedProfile.landAcres, 2);
    assert.equal(res3.updatedProfile.landOwnership, 'owned');
    pass(
      'Multilingual / Tanglish / Spoken Tamil Extraction',
      'Extracted Tanglish, Tamil script, and spoken Tamil number words accurately'
    );
  }

  // 3. Answering Follow-Up Question Updates Status
  {
    const initial = await extractProfile(
      'I am a farmer from Tamil Nadu and I own two acres of agricultural land.',
      'en',
      {}
    );
    const before = evaluateEligibility(initial.updatedProfile, schemes, [], 'en');
    const tnBefore = before.matchedSchemes.find((s) => s.id === 'tn-uzhavar-padhukappu');
    assert.equal(tnBefore.status, 'needs_confirmation');

    const followUp = await extractProfile('My annual income is 1.2 lakh', 'en', initial.updatedProfile);
    assert.equal(followUp.updatedProfile.annualIncome, 120000);
    const after = evaluateEligibility(followUp.updatedProfile, schemes, [], 'en');
    const tnAfter = after.matchedSchemes.find((s) => s.id === 'tn-uzhavar-padhukappu');
    assert.equal(tnAfter.status, 'likely_eligible');
    pass('Follow-Up Answer Transition', 'tn-uzhavar-padhukappu moved from needs_confirmation to likely_eligible');
  }

  // 4. Skipping a Question Moves to Next Question Without Looping
  {
    const student = await extractProfile('I am a college student from Kerala', 'en', {});
    const step1 = evaluateEligibility(student.updatedProfile, schemes, [], 'en');
    assert.equal(step1.nextQuestion?.field, 'annualIncome');

    const step2 = evaluateEligibility(student.updatedProfile, schemes, ['annualIncome'], 'en');
    assert.equal(step2.nextQuestion?.field, 'age');

    const step3 = evaluateEligibility(student.updatedProfile, schemes, ['annualIncome', 'age'], 'en');
    assert.equal(step3.nextQuestion, null);
    pass('Skip Question Progression', 'annualIncome -> age -> null without looping');
  }

  // 5. High-Income Profile Excludes Income-Capped Schemes
  {
    const highIncome = await extractProfile(
      'I am a farmer from Tamil Nadu with 2 acres and annual income 25 lakh',
      'en',
      {}
    );
    assert.equal(highIncome.updatedProfile.annualIncome, 2500000);
    const evalRes = evaluateEligibility(highIncome.updatedProfile, schemes, [], 'en');
    const ids = evalRes.matchedSchemes.map((s) => s.id);
    assert.ok(!ids.includes('tn-uzhavar-padhukappu'));
    assert.ok(!ids.includes('ab-pmjay'));
    assert.ok(!ids.includes('nfsa-ration-support'));
    assert.ok(evalRes.excludedCount >= 3);
    pass('High-Income Exclusion', `Excluded ${evalRes.excludedCount} schemes; no income-capped matches fabricated`);
  }

  console.log(`\nALL ${results.length} VERIFICATION TESTS PASSED.`);
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
