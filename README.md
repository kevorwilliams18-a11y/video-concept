# Pimento House

A mobile restaurant menu and ordering prototype inspired by the reference video, adapted for a fictional Kingston kitchen.

## Try it

Download the repository and open `index.html` in a browser. For testing with multiple tabs, serve the directory with `python -m http.server 8000` and open `http://localhost:8000/?table=8`. For a printed table QR, encode the hosted URL including the table number.

Search for `chicken dishes under J$1,500`, add a dish, check the basket total, and place a demo order. In Kitchen, progress the ticket from Received to Cooking to Ready. In Rewards, save a birthday within the coming week to try the complimentary starter.

## Scope

Menu questions use local ingredient, heat, diet and price matching. Orders and rewards are stored in browser local storage. The kitchen is a demo view. Production use requires a shared backend, staff authentication, server-verified orders and rewards, and a deployed HTTPS URL. No SMS is sent, no payment is collected and no personal data is sent to a restaurant.
