const jwt = require('jsonwebtoken');
const User = require('../models/user');

const authenticate = (req, res, next) => {
    try {
        const token = req.headers.authorization.split(" ")[1];
         
        if (!token) {
            return res.status(403).json({ message: "invalid token provided" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        console.log(decoded)
        req.user = decoded
        next()
    } catch (error) {
            return res.status(500).json({ message: "internal server Error" + error.message });
        
    }
}



const authorize = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await User.findOne({ where: { id: userId } });

        if (user.role === 'admin') {
            next()
            return;
        }

        return res.status(200).json({message: "sorry only Admin can access this resource"})
    } catch (error) {
            return res
              .status(500)
              .json({ message: "internal server Error" + error.message });
        
    }
}


module.exports = {
    authenticate,
    authorize
}