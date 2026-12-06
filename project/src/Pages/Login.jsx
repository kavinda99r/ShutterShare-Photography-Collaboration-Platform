import BackendNotice from "../components/BackendNotice";

import { TextField, Button, Container, Typography, Box, Card, CardContent } from "@mui/material";

import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import logo from "../Assets/Logo2.png";
import { Link as LinkRouter } from "react-router-dom";
function Login() {

  return <>
      <div>
        <nav className="navbar">
          <div className="logo-head">
            <img src={logo} alt="" className="logo" />
            <div className="logo-text">
              <h2>ShutterShare</h2>
              <p>Future Photography</p>
            </div>
          </div>

          <ul>
            <li>
              <LinkRouter to="/" className="action">
                Home
              </LinkRouter>
            </li>
            <LinkRouter to="/login" className="link-plain">
              <Button variant="outlined" color="primary" className="nav-button-spaced">
                Login
              </Button>
            </LinkRouter>
            <LinkRouter to="/signup" className="link-plain">
              <Button variant="outlined" color="primary" className="nav-button">
                Signup
              </Button>
            </LinkRouter>
          </ul>
        </nav>
      </div>
      <Container component="main" maxWidth="xs" className="auth-layout">
        <BackendNotice />
        <Card className="auth-card">
          <CardContent>
            <Typography component="h1" variant="h5" className="heading-spaced">
              Log In
            </Typography>
            <Box component="form" onSubmit={event => event.preventDefault()} noValidate>
              <TextField margin="normal" required fullWidth id="email" label="Email Address" name="email" autoComplete="email"   disabled/>
              <TextField margin="normal" required fullWidth name="password" label="Password" type="password" id="password" autoComplete="current-password"   disabled/>
              <Button type="submit" fullWidth variant="contained" color="primary"  className="auth-submit" disabled>
                Log In
              </Button>
            </Box>
            <Typography variant="body2" align="center" className="space-top">
              Create an account.{" "}
              <Link to="/signup" underline="none">
                Signup
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Container>
      <Footer />
    </>;
}
export default Login;
