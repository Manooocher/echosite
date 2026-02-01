let socket = null;

function connect(roomName) {
    socket = new WebSocket(
        `ws://${window.location.host}/ws/chat/${roomName}/`
    );

    socket.onopen = () => {
        console.log("WS connected");
    };

    socket.onmessage = (e) => {
        console.log("Message:", e.data);
    };
}

connect("global");
