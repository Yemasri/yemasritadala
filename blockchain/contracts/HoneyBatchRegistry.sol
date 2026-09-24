// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title HoneyBatchRegistry
 * @dev Immutable Honey Batch Traceability Registry for Honey Chain platform.
 * Anchors cryptographic batch hashes, origin, and quality verification on EVM networks.
 * Note: IoT sensor telemetry streams are stored off-chain in scalable databases,
 * while canonical cryptographic hashes are secured on-chain.
 */
contract HoneyBatchRegistry {
    address public owner;
    uint256 public totalBatchesCount;

    struct BatchRecord {
        string batchId;            // e.g. "HC-2026-0001"
        string hiveId;             // e.g. "HIVE-001"
        string beekeeperName;      // e.g. "Ramesh Patel"
        string originLocation;     // e.g. "Warangal, Telangana"
        string honeyType;          // e.g. "Raw Mustard Floral"
        uint256 quantityKg;        // e.g. 25
        uint256 harvestTimestamp;  // Unix timestamp of harvest
        bytes32 canonicalHash;     // SHA-256 canonical metadata hash
        uint256 registeredAtBlock; // Block number of registration
        uint256 registeredAtTime;  // Unix timestamp of registration
        bool isVerified;           // Inspection & cryptographic verification state
        bool isRevoked;            // Flag for counterfeit or tainted batch flagging
    }

    // Mapping from batchId to BatchRecord
    mapping(string => BatchRecord) private batches;
    // Array of all registered batch IDs
    string[] private batchIdList;
    // Authorized inspectors / KVIC nodes
    mapping(address => bool) public authorizedInspectors;

    // Events
    event BatchRegistered(
        string indexed batchId,
        bytes32 indexed canonicalHash,
        string hiveId,
        string beekeeperName,
        uint256 quantityKg,
        uint256 timestamp
    );

    event BatchVerified(
        string indexed batchId,
        bytes32 recalculatedHash,
        bool isMatch,
        uint256 timestamp
    );

    event BatchRevocationToggled(
        string indexed batchId,
        bool isRevoked,
        string reason,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "HoneyChain: caller is not the owner");
        _;
    }

    modifier onlyAuthorized() {
        require(msg.sender == owner || authorizedInspectors[msg.sender], "HoneyChain: caller not authorized");
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedInspectors[msg.sender] = true;
    }

    function setAuthorizedInspector(address inspector, bool status) external onlyOwner {
        authorizedInspectors[inspector] = status;
    }

    /**
     * @notice Registers a new honey batch with cryptographic proof
     */
    function registerBatch(
        string calldata batchId,
        string calldata hiveId,
        string calldata beekeeperName,
        string calldata originLocation,
        string calldata honeyType,
        uint256 quantityKg,
        uint256 harvestTimestamp,
        bytes32 canonicalHash
    ) external onlyAuthorized returns (bool) {
        require(bytes(batchId).length > 0, "Invalid batch ID");
        require(batches[batchId].registeredAtTime == 0, "Batch ID already registered");
        require(canonicalHash != bytes32(0), "Invalid hash");

        batches[batchId] = BatchRecord({
            batchId: batchId,
            hiveId: hiveId,
            beekeeperName: beekeeperName,
            originLocation: originLocation,
            honeyType: honeyType,
            quantityKg: quantityKg,
            harvestTimestamp: harvestTimestamp,
            canonicalHash: canonicalHash,
            registeredAtBlock: block.number,
            registeredAtTime: block.timestamp,
            isVerified: true,
            isRevoked: false
        });

        batchIdList.push(batchId);
        totalBatchesCount++;

        emit BatchRegistered(
            batchId,
            canonicalHash,
            hiveId,
            beekeeperName,
            quantityKg,
            block.timestamp
        );

        return true;
    }

    /**
     * @notice Verifies an incoming batch payload hash against the recorded immutable on-chain hash
     */
    function verifyBatchHash(
        string calldata batchId,
        bytes32 testHash
    ) external returns (bool matchFound, bool isRevoked) {
        BatchRecord memory record = batches[batchId];
        require(record.registeredAtTime > 0, "Batch does not exist on blockchain");

        bool matches = (record.canonicalHash == testHash) && (!record.isRevoked);

        emit BatchVerified(batchId, testHash, matches, block.timestamp);
        return (matches, record.isRevoked);
    }

    /**
     * @notice Retrieves batch record details
     */
    function getBatch(string calldata batchId) external view returns (BatchRecord memory) {
        require(batches[batchId].registeredAtTime > 0, "Batch not found");
        return batches[batchId];
    }

    /**
     * @notice Returns total number of registered batches
     */
    function getBatchCount() external view returns (uint256) {
        return totalBatchesCount;
    }

    /**
     * @notice Allows KVIC / Admin to flag counterfeit or compromised batches
     */
    function toggleBatchRevocation(string calldata batchId, bool revoke, string calldata reason) external onlyAuthorized {
        require(batches[batchId].registeredAtTime > 0, "Batch not found");
        batches[batchId].isRevoked = revoke;
        emit BatchRevocationToggled(batchId, revoke, reason, block.timestamp);
    }
}
