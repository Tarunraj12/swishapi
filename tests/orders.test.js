const request = require('supertest');
const { app, resetStore } = require('../src/app');

beforeEach(() => resetStore());

describe('Swish Delivery API Unique Tests', () => {

  test('GET /orders - Initial state should be empty', async () => {
    const res = await request(app).get('/orders');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('POST /orders - Should successfully place a Ghee Roast order for Arjun', async () => {
    const res = await request(app).post('/orders').send({
      customerName: 'Arjun Reddy',
      items: ['Ghee Roast', 'Filter Coffee'],
      totalPrice: 120,
      priority: true
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.message).toContain('Success');
    expect(res.body.order.customerName).toBe('Arjun Reddy');
    expect(res.body.order.id).toBe(1);
  });

  test('GET /orders/:id - Should retrieve Meera\'s order details', async () => {
    await request(app).post('/orders').send({
      customerName: 'Meera Nair', items: ['Poddi Idli'], totalPrice: 65
    });
    const res = await request(app).get('/orders/1');
    expect(res.statusCode).toBe(200);
    expect(res.body.customerName).toBe('Meera Nair');
  });

  test('PUT /orders/:id - Should update Siddharth\'s order price', async () => {
    await request(app).post('/orders').send({
      customerName: 'Siddharth', items: ['Masala Vada'], totalPrice: 40
    });
    const res = await request(app).put('/orders/1').send({ totalPrice: 55 });
    expect(res.statusCode).toBe(200);
    expect(res.body.updatedOrder.totalPrice).toBe(55);
  });

  test('DELETE /orders/:id - Should cancel Ananya\'s biryani order', async () => {
    await request(app).post('/orders').send({
      customerName: 'Ananya', items: ['Hyderabadi Biryani'], totalPrice: 220
    });
    const res = await request(app).delete('/orders/1');
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Swish order cancelled');
  });

  test('GET /orders/search - Should find orders matching "filter"', async () => {
    await request(app).post('/orders').send({
      customerName: 'Koushik', items: ['Filter Coffee'], totalPrice: 40
    });
    await request(app).post('/orders').send({
      customerName: 'Sneha', items: ['Cold Coffee'], totalPrice: 90
    });
    const res = await request(app).get('/orders/search?q=filter');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].customerName).toBe('Koushik');
  });

});
