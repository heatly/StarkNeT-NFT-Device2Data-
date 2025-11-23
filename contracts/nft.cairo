#[starknet::interface]
trait IERC721<TContractState> {
    fn balance_of(self: @TContractState, account: ContractAddress) -> u256;
    fn owner_of(self: @TContractState, token_id: u256) -> ContractAddress;
    fn transfer_from(ref self: TContractState, from: ContractAddress, to: ContractAddress, token_id: u256);
    fn approve(ref self: TContractState, to: ContractAddress, token_id: u256);
    fn set_approval_for_all(ref self: TContractState, operator: ContractAddress, approved: bool);
    fn get_approved(self: @TContractState, token_id: u256) -> ContractAddress;
    fn is_approved_for_all(self: @ContractState, owner: ContractAddress, operator: ContractAddress) -> bool;
    fn mint(ref self: TContractState, to: ContractAddress, token_id: u256, token_uri: ByteArray);
}

#[starknet::contract]
mod ERC721 {
    use starknet::{ContractAddress, get_caller_address};

    #[storage]
    struct Storage {
        _owners: LegacyMap<u256, ContractAddress>,
        _balances: LegacyMap<ContractAddress, u256>,
        _token_approvals: LegacyMap<u256, ContractAddress>,
        _operator_approvals: LegacyMap<(ContractAddress, ContractAddress), bool>,
        _name: ByteArray,
        _symbol: ByteArray,
        _token_uris: LegacyMap<u256, ByteArray>,
        _next_token_id: u256,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        Transfer: Transfer,
        Approval: Approval,
        ApprovalForAll: ApprovalForAll,
    }

    #[derive(Drop, starknet::Event)]
    struct Transfer {
        from: ContractAddress,
        to: ContractAddress,
        token_id: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct Approval {
        owner: ContractAddress,
        approved: ContractAddress,
        token_id: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct ApprovalForAll {
        owner: ContractAddress,
        operator: ContractAddress,
        approved: bool,
    }

    #[constructor]
    fn constructor(ref self: ContractState, name: ByteArray, symbol: ByteArray) {
        self._name.write(name);
        self._symbol.write(symbol);
        self._next_token_id.write(1);
    }

    #[abi(embed_v0)]
    impl ERC721Impl of IERC721<ContractState> {
        fn balance_of(self: @ContractState, account: ContractAddress) -> u256 {
            self._balances.read(account)
        }

        fn owner_of(self: @ContractState, token_id: u256) -> ContractAddress {
            self._owners.read(token_id)
        }

        fn transfer_from(ref self: ContractState, from: ContractAddress, to: ContractAddress, token_id: u256) {
            assert(self._owners.read(token_id) == from, 'ERC721: transfer from incorrect owner');
            self._approve(ContractAddress::zero(), token_id);
            self._balances.write(from, self._balances.read(from) - 1);
            self._balances.write(to, self._balances.read(to) + 1);
            self._owners.write(token_id, to);
            self.emit(Transfer { from, to, token_id });
        }

        fn approve(ref self: ContractState, to: ContractAddress, token_id: u256) {
            let owner = self.owner_of(token_id);
            assert(owner == get_caller_address(), 'ERC721: approve caller is not owner');
            self._approve(to, token_id);
        }

        fn set_approval_for_all(ref self: ContractState, operator: ContractAddress, approved: bool) {
            let owner = get_caller_address();
            self._operator_approvals.write((owner, operator), approved);
            self.emit(ApprovalForAll { owner, operator, approved });
        }

        fn get_approved(self: @ContractState, token_id: u256) -> ContractAddress {
            self._token_approvals.read(token_id)
        }

        fn is_approved_for_all(self: @ContractState, owner: ContractAddress, operator: ContractAddress) -> bool {
            self._operator_approvals.read((owner, operator))
        }

        fn mint(ref self: ContractState, to: ContractAddress, token_id: u256, token_uri: ByteArray) {
            assert(self._owners.read(token_id) == ContractAddress::zero(), 'ERC721: token already minted');
            self._balances.write(to, self._balances.read(to) + 1);
            self._owners.write(token_id, to);
            self._token_uris.write(token_id, token_uri);
            self.emit(Transfer { from: ContractAddress::zero(), to, token_id });
        }
    }

    #[generate_trait]
    impl InternalImpl of InternalTrait {
        fn _approve(ref self: ContractState, to: ContractAddress, token_id: u256) {
            self._token_approvals.write(token_id, to);
            self.emit(Approval { owner: self.owner_of(token_id), approved: to, token_id });
        }
    }
}
