const WebSocket = require('ws');
const { WebSocketServer } = require('ws');
const { findUserById } = require('../models/userModel');

// Store connected clients
const clients = new Set();

// Start the WebSocket server
function initializeWebSocket(server, sessionMiddleware) {

    const wss = new WebSocketServer({
        noServer: true,
        maxPayload: 4096
    });

    // Handle WebSocket connection requests
    server.on('upgrade', (request, socket, head) => {

        // Reject invalid WebSocket paths
        if (request.url !== '/ws') {
            socket.destroy();
            return;
        }

        // Check browser origin
        const allowedOrigin = process.env.WS_ALLOWED_ORIGIN
            || 'http://127.0.0.1:3000';

        if (request.headers.origin &&
            request.headers.origin !== allowedOrigin) {

            socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
            socket.destroy();
            return;
        }

        // Read the existing session cookie
        sessionMiddleware(request, {}, async (error) => {

            try {

                // Reject unauthenticated users
                if (error ||
                    !request.session ||
                    !request.session.userId) {

                    socket.write(
                        'HTTP/1.1 401 Unauthorized\r\n\r\n'
                    );

                    socket.destroy();
                    return;
                }

                // Find the authenticated user
                const user = await findUserById(
                    request.session.userId
                );

                if (!user) {
                    socket.write(
                        'HTTP/1.1 401 Unauthorized\r\n\r\n'
                    );

                    socket.destroy();
                    return;
                }

                // Complete the WebSocket connection
                wss.handleUpgrade(
                    request,
                    socket,
                    head,
                    (ws) => {

                        // Save authenticated user information
                        ws.userId = user.id;
                        ws.sessionId = request.sessionID;
                        ws.sessionStore = request.sessionStore;

                        wss.emit('connection', ws);
                    }
                );

            } catch (error) {
                console.error('WebSocket authentication failed');
                socket.destroy();
            }
        });
    });

    // Handle successful connections
    wss.on('connection', (ws) => {

        clients.add(ws);

        console.log(
            `WebSocket connected: User ${ws.userId}`
        );

        // Send a welcome notification
        ws.send(JSON.stringify({
            type: 'connected',
            message: 'Connected to FitTrack notifications'
        }));

        // Remove disconnected clients
        ws.on('close', () => {
            clients.delete(ws);
        });

        // Handle connection errors
        ws.on('error', () => {
            clients.delete(ws);
            ws.terminate();
        });
    });

    return wss;
}

// Check that the session is still valid
function getActiveUser(ws) {

    return new Promise((resolve, reject) => {

        ws.sessionStore.get(
            ws.sessionId,
            async (error, session) => {

                try {

                    if (error ||
                        !session ||
                        session.userId !== ws.userId) {

                        ws.close(1008, 'Invalid session');
                        return resolve(null);
                    }

                    // Check session expiration
                    if (session.cookie.expires &&
                        new Date(session.cookie.expires)
                            .getTime() <= Date.now()) {

                        ws.close(1008, 'Session expired');
                        return resolve(null);
                    }

                    // Retrieve the current user and role
                    const user = await findUserById(
                        ws.userId
                    );

                    if (!user) {
                        ws.close(1008, 'Invalid user');
                        return resolve(null);
                    }

                    resolve(user);

                } catch (error) {
                    reject(error);
                }
            }
        );
    });
}

// Send a notification to matching clients
async function deliverNotification(notification, filter) {

    for (const ws of clients) {

        try {

            // Check whether the connection is open
            if (ws.readyState !== WebSocket.OPEN) {
                continue;
            }

            // Verify the current session and user
            const user = await getActiveUser(ws);

            if (user &&
                filter(user) &&
                ws.readyState === WebSocket.OPEN) {

                ws.send(
                    JSON.stringify(notification),
                    (error) => {
                        if (error) {
                            ws.terminate();
                        }
                    }
                );
            }

        } catch (error) {
            console.error('Notification delivery failed');
            ws.terminate();
        }
    }
}

// Send a private notification to one user
function sendNotification(userId, notification) {

    return deliverNotification(
        notification,
        (user) => user.id === userId
    );
}

// Send notifications to administrators
function notifyAdmins(notification) {

    return deliverNotification(
        notification,
        (user) => user.role === 'admin'
    );
}

// Export notification functions
module.exports = {
    initializeWebSocket,
    sendNotification,
    notifyAdmins
};