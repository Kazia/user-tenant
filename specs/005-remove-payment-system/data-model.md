# Data Model Constraints: Remove Payment System

### Impacted Entities

**`Team` or `User` Tables**

The key changes to the dataset involve schema migrations dropping specific columns.

#### Removed Fields
- `stripe_customer_id`: Previously bound to Stripe's Customer object.
- `stripe_subscription_id`: Previously bound to Stripe's active Subscription.
- `stripe_product_id`: Previously bound to Stripe's Product ID.

#### Transitions
- All queries relying on these columns for determining "Premium" status or active subscriptions must be refactored to grant unconditional access, or access based purely on standard internal roles rather than billing states.
