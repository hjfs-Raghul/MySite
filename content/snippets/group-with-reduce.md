---
title: Total per group with reduce
language: javascript
summary: Sum order totals per city using Array.reduce.
tags:
  - javascript
  - arrays
runnable: true
published: true
code: |-
  const orders = [
    { city: "Chennai", total: 120 },
    { city: "Coimbatore", total: 80 },
    { city: "Chennai", total: 60 },
  ];
  const totals = orders.reduce((acc, o) => {
    acc[o.city] = (acc[o.city] ?? 0) + o.total;
    return acc;
  }, {});
  console.log(totals);
  console.log(Object.keys(totals).length + " cities");
output: |-
  { Chennai: 180, Coimbatore: 80 }
  2 cities
---
`reduce` walks the array once and carries an accumulator object. For each order it adds the total to that city's running sum, using `??` to start from zero the first time a city appears.
