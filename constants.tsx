
import React from 'react';
import { Product } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'P001',
    name: 'Eco-Friendly Water Bottle (1L)',
    category: 'Home & Kitchen',
    historicalData: Array.from({ length: 90 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (90 - i));
      const baseSales = 20 + Math.sin(i / 5) * 10;
      const randomness = Math.random() * 5;
      const promo = i % 14 === 0 ? 15 : 0;
      return {
        date: date.toISOString().split('T')[0],
        sales: Math.round(baseSales + randomness + promo),
        price: 25.0,
        promotions: i % 14 === 0,
        stockLevel: 100 - (i % 50)
      };
    })
  },
  {
    id: 'P002',
    name: 'Wireless Noise Cancelling Headphones',
    category: 'Electronics',
    historicalData: Array.from({ length: 90 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (90 - i));
      const baseSales = 50 + (i / 10); // Steady growth
      const randomness = Math.random() * 10;
      return {
        date: date.toISOString().split('T')[0],
        sales: Math.round(baseSales + randomness),
        price: 199.0,
        promotions: i > 60 && i < 70,
        stockLevel: 200 - i
      };
    })
  }
];

export const CATEGORIES = ['All', 'Home & Kitchen', 'Electronics', 'Fashion', 'Grocery'];
