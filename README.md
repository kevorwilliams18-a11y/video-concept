# Pimento House
A Jamaican restaurant table service app with a guest menu and staff stations.

## Try a service
Open index.html directly for a single-browser demo with all staff controls unlocked. For guests on different phones and a kitchen screen, run the server below. Ordinary static hosting alone cannot run the shared order system.

## Shared service
Use Node.js 18 or later, with no package installation. Set STAFF_KEY to a private secret of at least 12 characters in the server environment, then run `node server.cjs`. The default port is 8080. PORT, HOST and DATA_DIR are configurable. Use one running server process with a persistent writable data directory. Run behind HTTPS when hosting online. Keep the data directory out of the web root and back it up.

Open the hosted menu with `/?table=8` for table 8. Use Staff → Print QR cards to generate links to the guest-accessible address. Guests at the same table choose distinct seat numbers for separate subtotals. All guests at a table can see its active bill. Stock and wait times refresh on connected clients approximately every 2.5 seconds.

In Staff, enter STAFF_KEY to see kitchen and bar tickets, floor requests, availability, wait times and cashier bills. After collecting payment separately, close the table to archive its tickets and start a fresh visit. The server stores the order log in data/service.json by default; closing a table retains the log. A table link identifies the table, and anyone who knows it can submit a guest order. Birthday rewards are browser-based demo offers.

This release provides its own restaurant order log and kitchen/bar screens. External POS integration and payment processing are separate.