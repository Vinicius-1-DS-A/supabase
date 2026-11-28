require("dotenv").config({ path: __dirname + "/../.env" });

const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`TaskFlow rodando em http://localhost:${PORT}`);
});