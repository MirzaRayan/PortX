import { User } from "../models/user.models.js";

const generateAccessToken = async (userID) => {
  try {
    const user = await User.findById(userID);
    const accessToken = user.GenerateAccessToken();
    return accessToken;
  } catch (error) {
    console.log("Error while generating access token", error);
    throw error;
  }
};

const options = {
  httpOnly: true,
  secure: false,
};

const registerUser = async (req, res) => {
  // Getting user details

  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).send("All fields are required");
    }

    // Checking if user already exists
    const existedUser = await User.findOne({
      email,
    });

    if (existedUser) {
      return res.status(400).send("User with same email already exists");
    }

    // Crearting new User
    const newUser = await User.create({
      name,
      email,
      password,
    });

    // Checking if user is created or not and also removing password from response
    const createdUser = await User.findById(newUser._id).select("-password");

    if (!createdUser) {
      return res.status(500).send("Something went wrong while creating User");
    }

    // Returning response
    return res.status(201).json({
      message: "User created Successfully!",
      data: createdUser,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send("Internal Server Error while registering User");
  }
};

const loginUser = async (req, res) => {
  try {
    //Getting user details
    const { email, password } = req.body;

    // Checking for fields
    if (!email || !password) {
      return res.status(400).send("All fields are required");
    }

    // Finding user with email or username
    const user = await User.findOne({ email });

    //Checking if user exists
    if (!user) {
      return res.status(404).send("User doesn't exists");
    }

    // Checking if password is correct
    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
      return res.status(400).send("Invalid credentials");
    }

    // Generating access token
    const accessToken = await generateAccessToken(user._id);

    const loggedInUser = await User.findById(user._id).select("-password");

    // send cookies
    return res.status(200).cookie("accessToken", accessToken, options).json({
      message: "User loggedIn successfully",
      data: loggedInUser,
      accessToken: accessToken,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong during login",
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    //Clearing cookies
    return res.status(200).clearCookie("accessToken", options).json({
      message: "User logged out successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong during logout",
    });
  }
};

const getUser = async (req, res) => {
    try {
        const userData = await User.findById(req.user._id).select("-password")

        if(!userData) {
            return res.status(404).send("User Not Found!")
        }

        return res.status(200).json({
            message:"User Data fetched successfully",
            data: userData
        })
    } catch (error) {
        console.log(error);
        return res.status(500).send("Server Error while getting user Data")
    }
};

export { registerUser, loginUser, logoutUser, getUser };
