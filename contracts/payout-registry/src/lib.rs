#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, String};

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum PaymentStatus {
    Requested,
    Funded,
    Paid,
    Failed,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PaymentRecord {
    pub payment_id: String,
    pub payer: Address,
    pub source_asset: String,
    pub source_amount: i128,
    pub country_code: String,
    pub local_currency: String,
    pub quote_id_hash: String,
    pub anchor_transaction_hash: String,
    pub payout_reference_hash: String,
    pub status: PaymentStatus,
    pub created_at: u64,
    pub updated_at: u64,
}

#[contracttype]
enum DataKey {
    Admin,
    Payment(String),
}

#[contract]
pub struct PayoutRegistry;

#[contractimpl]
impl PayoutRegistry {
    /// One-time initialization. The admin should be a controlled operator account.
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("already initialized");
        }
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.events().publish((symbol_short!("registry"), symbol_short!("init")), admin);
    }

    /// Record a payout request for auditability. This contract does not custody assets.
    pub fn record_requested(
        env: Env,
        payment_id: String,
        payer: Address,
        source_asset: String,
        source_amount: i128,
        country_code: String,
        local_currency: String,
        quote_id_hash: String,
    ) {
        Self::require_admin(&env);
        if source_amount <= 0 {
            panic!("amount must be positive");
        }
        if env.storage().persistent().has(&DataKey::Payment(payment_id.clone())) {
            panic!("payment already exists");
        }
        let now = env.ledger().timestamp();
        let record = PaymentRecord {
            payment_id: payment_id.clone(), payer, source_asset, source_amount,
            country_code, local_currency, quote_id_hash,
            anchor_transaction_hash: String::from_str(&env, ""),
            payout_reference_hash: String::from_str(&env, ""),
            status: PaymentStatus::Requested, created_at: now, updated_at: now,
        };
        env.storage().persistent().set(&DataKey::Payment(payment_id.clone()), &record);
        env.events().publish((symbol_short!("payment"), symbol_short!("requested")), payment_id);
    }

    /// Attestor records the Stellar deposit after independently verifying it with the anchor/ledger.
    pub fn mark_funded(env: Env, payment_id: String, stellar_tx_hash: String) {
        Self::require_admin(&env);
        let mut record = Self::get_or_panic(&env, payment_id.clone());
        if record.status != PaymentStatus::Requested {
            panic!("invalid state transition");
        }
        record.anchor_transaction_hash = stellar_tx_hash;
        record.status = PaymentStatus::Funded;
        record.updated_at = env.ledger().timestamp();
        env.storage().persistent().set(&DataKey::Payment(payment_id.clone()), &record);
        env.events().publish((symbol_short!("payment"), symbol_short!("funded")), payment_id);
    }

    /// Attestor records a completed local payout after the anchor reports completion.
    pub fn mark_paid(env: Env, payment_id: String, payout_reference_hash: String) {
        Self::require_admin(&env);
        let mut record = Self::get_or_panic(&env, payment_id.clone());
        if record.status != PaymentStatus::Funded {
            panic!("invalid state transition");
        }
        record.payout_reference_hash = payout_reference_hash;
        record.status = PaymentStatus::Paid;
        record.updated_at = env.ledger().timestamp();
        env.storage().persistent().set(&DataKey::Payment(payment_id.clone()), &record);
        env.events().publish((symbol_short!("payment"), symbol_short!("paid")), payment_id);
    }

    pub fn mark_failed(env: Env, payment_id: String, reason_hash: String) {
        Self::require_admin(&env);
        let mut record = Self::get_or_panic(&env, payment_id.clone());
        if record.status == PaymentStatus::Paid || record.status == PaymentStatus::Failed {
            panic!("terminal payment state");
        }
        record.payout_reference_hash = reason_hash;
        record.status = PaymentStatus::Failed;
        record.updated_at = env.ledger().timestamp();
        env.storage().persistent().set(&DataKey::Payment(payment_id.clone()), &record);
        env.events().publish((symbol_short!("payment"), symbol_short!("failed")), payment_id);
    }

    pub fn get_payment(env: Env, payment_id: String) -> PaymentRecord {
        Self::get_or_panic(&env, payment_id)
    }

    fn require_admin(env: &Env) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap_or_else(|| panic!("not initialized"));
        admin.require_auth();
    }

    fn get_or_panic(env: &Env, payment_id: String) -> PaymentRecord {
        env.storage().persistent().get(&DataKey::Payment(payment_id)).unwrap_or_else(|| panic!("payment not found"))
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::{testutils::Address as _, Env};

    #[test]
    fn records_request_funding_and_payout() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::generate(&env);
        let payer = Address::generate(&env);
        let contract_id = env.register(PayoutRegistry, ());
        let client = PayoutRegistryClient::new(&env, &contract_id);
        client.initialize(&admin);
        let id = String::from_str(&env, "payment-test-001");
        client.record_requested(&id, &payer, &String::from_str(&env, "USDC"), &10_000_000, &String::from_str(&env, "NG"), &String::from_str(&env, "NGN"), &String::from_str(&env, "quote-hash"));
        assert_eq!(client.get_payment(&id).status, PaymentStatus::Requested);
        client.mark_funded(&id, &String::from_str(&env, "stellar-tx-hash"));
        assert_eq!(client.get_payment(&id).status, PaymentStatus::Funded);
        client.mark_paid(&id, &String::from_str(&env, "payout-reference-hash"));
        assert_eq!(client.get_payment(&id).status, PaymentStatus::Paid);
    }

    #[test]
    #[should_panic(expected = "invalid state transition")]
    fn cannot_mark_paid_before_funded() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::generate(&env);
        let payer = Address::generate(&env);
        let contract_id = env.register(PayoutRegistry, ());
        let client = PayoutRegistryClient::new(&env, &contract_id);
        client.initialize(&admin);
        let id = String::from_str(&env, "payment-test-002");
        client.record_requested(&id, &payer, &String::from_str(&env, "XLM"), &100, &String::from_str(&env, "KE"), &String::from_str(&env, "KES"), &String::from_str(&env, "quote-hash"));
        client.mark_paid(&id, &String::from_str(&env, "payout-hash"));
    }
}
