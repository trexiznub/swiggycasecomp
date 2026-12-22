# Swiggy Campus Mode (concept)

Clickable prototype for Swiggy Food for Thought 2.0. Nothing here places a real order or takes a payment.

## Run it

```
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).

| Address | View |
| --- | --- |
| `/` | Student phone and restaurant console, side by side |
| `/student` | Student only |
| `/restaurant/momo-point` | One restaurant, full screen |
| `/ops` | Operations dashboard |

## Demo run

1. Reset demo, then See the menu.
2. Steamed Veg Momos, Large, Add, View cart, Pay ₹164. Momo Point's count goes up. (To show a bigger order, add more Momo Point dishes first; the fees are charged once.)
3. Jump to cutoff, then Mark batch ready.
4. Jump to pickup. Code B-47 appears. Tap I've collected.
5. Answer Yes. Momo Point goes from 94% to 95%.
6. Open Operations and drag the slider to 3 and back up.

## Change names, prices or assumptions

- `src/data/seed.json`: campus, restaurants, dishes, prices, sample orders
- `src/data/config.json`: rider cost, commissions and fees

Press Reset demo after editing either file.
