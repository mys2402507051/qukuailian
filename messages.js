const messageType = require("./messages-type.js");
const {
    REQUEST_LATEST_BLOCK,
    RECEIVE_LATEST_BLOCK,
    REQUEST_LAREST_BLOCKCHAIN,
    RECEIVE_LAREST_BLOCKCHAIN,
    HANDSHAKE,
} = messageType;
class Message {
    static getLatestBlock() {
        return {
            type:REQUEST_LATEST_BLOCK,
        };
    }
    static sendLatestBlock(block) {
        return {
            type:RECEIVE_LATEST_BLOCK,
            data:block,
        };
    }
    static getBlockchain() {
        return {
            type:REQUEST_LAREST_BLOCKCHAIN,
        };
    }
    static sendBlockchain(blockchain) {
        return {
            type:RECEIVE_LAREST_BLOCKCHAIN,
            data:blockchain,
        };
    }
    static getHandshake(port) {
        return {
            type:HANDSHAKE,
            data:{port},
        };
    }
}
module.exports = Message;
