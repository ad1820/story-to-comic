import amqp from 'amqplib'
import dotenv from 'dotenv'

dotenv.config()

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost'

let connection = null
let channel = null

const connectRabbitMQ = async() => {
    try {
        // console.log(`[RabbitMQ] Attempting to connect to ${RABBITMQ_URL}...`)
        connection = await amqp.connect(RABBITMQ_URL)
        console.log('✅[RabbitMQ] Connection established successfully.')

        channel = await connection.createChannel()
        console.log('[RabbitMQ] Channel created successfully.')

        connection.on('error', (err) => {
            console.error('❌[RabbitMQ] Connection error event:', err)
            channel = null
            connection = null
        })

        connection.on('close', () => {
            console.warn('[RabbitMQ] Connection closed event.')
            channel = null
            connection = null
        })

        return { connection, channel }
    } catch (error) {
        console.error('[RabbitMQ] Connection Failed Exception:', error)
        throw error
    }
}

const getChannel = async () => {
    if (!channel) {
        await connectRabbitMQ()
    }
    return channel
}

export { connectRabbitMQ, getChannel }
