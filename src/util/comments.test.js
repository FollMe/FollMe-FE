import { addComment, mergeMissedComments } from './comments';

describe('addComment', () => {
  const list = [{ id: 1, replies: [{ id: 2 }] }, { id: 3 }];

  it('appends a top-level comment', () => {
    expect(addComment(list, { id: 4 }).map(c => c.id)).toEqual([1, 3, 4]);
  });

  it('appends a reply without touching the original list', () => {
    const out = addComment(list, { id: 5 }, 3);
    expect(out[1].replies.map(r => r.id)).toEqual([5]);
    expect(list[1].replies).toBeUndefined();
  });

  it('ignores a comment it already has', () => {
    expect(addComment(list, { id: 3 })).toBe(list);
    expect(addComment(list, { id: 2 }, 1)).toBe(list);
  });

  it('ignores a reply to a comment it does not have', () => {
    expect(addComment(list, { id: 6 }, 99)).toBe(list);
  });
});

describe('mergeMissedComments', () => {
  it('marks comments and replies posted while disconnected as new', () => {
    const current = [{ id: 1, replies: [{ id: 2 }] }];
    const fetched = [{ id: 1, replies: [{ id: 2 }, { id: 4 }] }, { id: 3 }];
    const merged = mergeMissedComments(current, fetched);
    expect(merged[0].new).toBeUndefined();
    expect(merged[0].replies.map(r => Boolean(r.new))).toEqual([false, true]);
    expect(merged[1].new).toBe(true);
  });

  it('keeps the new mark of comments that already had it', () => {
    const merged = mergeMissedComments([{ id: 1, new: true }], [{ id: 1, content: 'x' }]);
    expect(merged[0]).toMatchObject({ id: 1, content: 'x', new: true });
  });
});
