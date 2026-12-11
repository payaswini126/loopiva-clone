import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { matchFixes, planFor, streakFrom } from '../src/core.js';

const W = { 'x-workspace': 'test-ws-hooklet' };

describe('logic', () => {
  it('counts a streak that may end yesterday', () => {
    expect(streakFrom(['2026-12-09', '2026-12-10', '2026-12-11'], '2026-12-11')).toBe(3);
    expect(streakFrom(['2026-12-09', '2026-12-10'], '2026-12-11')).toBe(2);
    expect(streakFrom(['2026-12-08'], '2026-12-11')).toBe(0);
  });
  it('matches a described problem to the right fix', () => {
    expect(matchFixes('my rows keep getting wider and wider')[0].id).toBe('growing');
    expect(matchFixes('the chain is so tight I cannot get my hook in')[0].id).toBe('tight-chain');
    expect(matchFixes('granny square is wavy and ruffled')[0].id).toBe('granny-ruffle');
    expect(matchFixes('zzz qqq')).toHaveLength(0);
  });
  it('paces the plan by minutes per day', () => {
    const slow = planFor('new', 'scarf', 5); const fast = planFor('some', 'scarf', 30);
    expect(slow.totalDays).toBeGreaterThan(fast.totalDays);
    expect(fast.startAt).toBe('d2-chain');
    expect(slow.firstPattern.slug).toBe('basic-scarf');
  });
});

describe('api', () => {
  it('seeds a learner with progress and a project', async () => {
    expect((await request(app).get('/api/health')).body.ok).toBe(true);
    const m = await request(app).get('/api/me').set(W);
    expect(m.body.stats.streak).toBe(2);
    expect(m.body.stats.stepsDone).toBe(6);
    expect(m.body.next.id).toBe('d2-chain');
    const p = await request(app).get('/api/projects').set(W);
    expect(p.body.projects[0].rows).toBe(4);
  });
  it('onboards and completes a lesson', async () => {
    const o = await request(app).post('/api/onboarding').set(W).send({ name: 'Asha', level: 'new', goal: 'granny', minutes: 10, reminder: '19:30' });
    expect(o.body.learner.onboarded).toBe(true);
    expect(o.body.plan.firstPattern.slug).toBe('granny-coaster');
    const l = await request(app).get('/api/lessons/d2-chain').set(W);
    let last;
    for (let i = 0; i < l.body.steps.length; i++) last = await request(app).post('/api/progress').set(W).send({ lessonId: 'd2-chain', step: i });
    expect(last!.body.lessonComplete).toBe(true);
    expect((await request(app).post('/api/progress').set(W).send({ lessonId: 'd2-chain', step: 99 })).status).toBe(400);
  });
  it('filters patterns, saves one and runs a row counter', async () => {
    const all = await request(app).get('/api/patterns').set(W);
    expect(all.body.patterns.length).toBe(all.body.total);
    const ami = await request(app).get('/api/patterns?cat=amigurumi&level=2').set(W);
    expect(ami.body.patterns.every((p: { cat: string; level: number }) => p.cat === 'amigurumi' && p.level === 2)).toBe(true);
    expect((await request(app).post('/api/patterns/heart/save').set(W)).body.saved).toBe(true);
    expect((await request(app).get('/api/patterns?saved=1').set(W)).body.patterns.map((p: { slug: string }) => p.slug)).toEqual(['heart']);
    const pr = await request(app).post('/api/projects').set(W).send({ patternSlug: 'granny-coaster' });
    expect(pr.status).toBe(201);
    await request(app).patch(`/api/projects/${pr.body.id}`).set(W).send({ stitchDelta: 1 });
    const up = await request(app).patch(`/api/projects/${pr.body.id}`).set(W).send({ rowDelta: 1 });
    expect(up.body.rows).toBe(1);
    expect(up.body.stitches).toBe(0);
    expect(up.body.currentRow).toMatch(/^Rnd 1/);
    expect((await request(app).post('/api/projects').set(W).send({})).status).toBe(400);
  });
  it('matches fixes over the API and 404s unknown routes', async () => {
    const r = await request(app).post('/api/fixes/match').set(W).send({ q: 'my piece is curling up like a banana' });
    expect(r.body.matches[0].id).toBe('curling');
    expect((await request(app).get('/api/patterns/nope').set(W)).status).toBe(404);
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });
});
