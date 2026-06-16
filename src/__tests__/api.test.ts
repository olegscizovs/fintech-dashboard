/**
 * @jest-environment node
 */
import { GET as getTransactions, POST as createTransaction } from '../app/api/transactions/route';
import { GET as getNotes, PUT as updateNote } from '../app/api/notes/route';

describe('REST API Endpoint Routes', () => {
  test('Transactions API: should fetch transactions successfully', async () => {
    const req = new Request('http://localhost/api/transactions');
    const res = await getTransactions(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('transactions');
    expect(Array.isArray(data.transactions)).toBe(true);
  });

  test('Transactions API: should return 201 for valid payloads', async () => {
    const payload = {
      category: 'Rent Payment',
      amount: 1500.0,
      type: 'EXPENSE',
      date: new Date().toISOString(),
    };
    const req = new Request('http://localhost/api/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const res = await createTransaction(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.category).toBe('Rent Payment');
    expect(data.amount).toBe(1500.0);
  });

  test('Transactions API: should reject invalid negative amounts with 400', async () => {
    const payload = {
      category: 'Refund',
      amount: -10.0,
      type: 'INCOME',
    };
    const req = new Request('http://localhost/api/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const res = await createTransaction(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Numeric entry must be greater than zero');
  });

  test('Notes API: should retrieve notes successfully', async () => {
    const res = await getNotes();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('text');
  });

  test('Notes API: should update note payload with PUT request', async () => {
    const encryptedText = 'ivBase64:ciphertextBase64';
    const req = new Request('http://localhost/api/notes', {
      method: 'PUT',
      body: JSON.stringify({ text: encryptedText }),
    });
    const res = await updateNote(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.text).toBe(encryptedText);
  });
});
