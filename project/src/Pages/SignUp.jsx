import BackendNotice from "../components/BackendNotice";
import { useState } from "react";
import { Link } from "react-router-dom";

import { TextField, Button, Container, Typography, Box, Card, CardContent, FormControl, Select, MenuItem, Grid, InputLabel } from "@mui/material";

import { Link as LinkRouter } from "react-router-dom";
import logo from "../Assets/Logo2.png";
import Footer from "../components/Footer";
function Signup() {
  const [role, setRole] = useState('client');
  const handleRoleChange = event => setRole(event.target.value);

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
        <Card className="signup-card">
          <CardContent>
            <Typography component="h1" variant="h5" className="heading-spaced">
              Sign Up
            </Typography>
            <Box component="form" onSubmit={event => event.preventDefault()} noValidate>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField margin="normal" required fullWidth id="username" label="Username" name="username" autoComplete="username"   disabled/>
                  <TextField margin="normal" required fullWidth id="email" label="Email Address" name="email" autoComplete="email"   disabled/>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField margin="normal" required fullWidth name="password" label="Password" type="password" id="password" autoComplete="current-password"   disabled/>
                  <FormControl fullWidth margin="normal">
                    <InputLabel required>Select Role</InputLabel>
                    <Select label="Select Role" value={role} required onChange={handleRoleChange} displayEmpty inputProps={{
                    "aria-label": "Role"
                  }} disabled>
                      <MenuItem value="client">Client</MenuItem>
                      <MenuItem value="photographer">Photographer</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <Box>
                <Button type="submit" fullWidth variant="contained" color="primary"  className="auth-submit" disabled>
                  Sign Up
                </Button>
              </Box>
            </Box>
            <Typography variant="body2" align="center" className="space-top">
              Already have an account?{" "}
              <Link to="/login" underline="none">
                Log In
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Container>
      <Footer />
    </>;
}
export default Signup;
