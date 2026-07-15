#### Delivery semantics. What guarantee do you offer the customer — at-most-once, at-least-once, exactly-once? What does that guarantee cost, and what does it demand of the customer?
At-least-once. Retries on failure until success or exhaustion, so no event is silently dropped 

#### Retry behavior. How many times, how far apart, and what's the terminal state when an endpoint just never comes back?
exponential backoff , 1s -> 2s -> 4s -> 8s .. , but with maximum 5 attempt only (demo) , once it pushed 5 times and failed , it will set the status to exhausted, and the user (client) need to manually trigger trough re-send enpoint , which will start the push process again

#### Long outages. A customer's endpoint is down for six hours. What does your service do during that window, and what happens to everyone else's deliveries meanwhile?
it will keep pushing / retry hitting the registered client url with delay growing backoff, and does not delay on other pushing events,

#### Ordering. Do events for a given customer arrive in the order they were produced? Should they?
current code does not implement the ordering yet, and should they?, i think it depend on the particular event case, certain event definetly need info which event is being ran and processed first 
