import BackendNotice from "../components/BackendNotice";
import React, { useState } from "react";

import { TextField, Button, Container, Avatar, Typography, Box, Grid, Card, CardContent, IconButton, Dialog, DialogActions, DialogContent, DialogTitle, Switch, FormControlLabel, List, ListItem, ListItemButton, ListItemAvatar, ListItemText, Badge, Popover, Divider } from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import NotificationsIcon from "@mui/icons-material/Notifications";

import { Link as LinkRouter } from "react-router-dom";
import logo from "../Assets/Logo2.png";
import Footer from "../components/Footer";
function PhotographerDashboard() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [viewImage, setViewImage] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);
  const [viewMode, setViewMode] = useState('default');
  const open = Boolean(anchorEl);
  const profilePicture = '';
  const isAvailable = false;
  const notifications = [];
  const contactedClients = [];
  const previewUrls = [];
  const uploadedImages = [];
  const clientSelectedImages = [];
  const portfolioImages = [];
  const buttonText = 'Upload Images';
  const removeButtonText = 'Remove All Images';
  const sendButtonText = 'Send Images';
  const handleClick = event => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleOpenDialog = image => { setViewImage(image); setOpenDialog(true); };
  const handleCloseDialog = () => { setOpenDialog(false); setViewImage(''); };
  const handleContactClick = client => { setSelectedContact(client); setViewMode('contactDetails'); };
  const handleBackClick = () => { setSelectedContact(null); setViewMode('default'); };

  return <>
      <div className="nav-section nav-section-bordered">
        <nav className="navbar-dash">
          <div className="logo-head">
            <img src={logo} alt="" className="logo" />
            <div className="logo-text">
              <h2>ShutterShare</h2>
              <p>Future Photography</p>
            </div>
          </div>
          <ul className="photographer-nav-actions">
            <li>
            <Box className="align-end-flush">
  <IconButton color="primary" onClick={handleClick} aria-label="Notifications">
    <Badge badgeContent={notifications.length} color="error">
      <NotificationsIcon />
    </Badge>
  </IconButton>
  <Popover open={open} anchorEl={anchorEl} onClose={handleClose} anchorOrigin={{
                vertical: "bottom",
                horizontal: "right"
              }} transformOrigin={{
                vertical: "top",
                horizontal: "right"
              }} className="notification-popover">
    <Box className="notification-panel">
      {/* Notification Title with Icon */}
      <Box className="notification-heading">
        <NotificationsIcon className="notification-icon" />
        <Typography variant="h6" className="text-muted">
          Notifications
        </Typography>
      </Box>
      
      {/* Divider after the title */}
      <Divider className="divider-bottom" />

      {/* Notification list */}
      {notifications.length > 0 ? <List>
          {notifications.map(notification => <React.Fragment key={notification.id}>
              <ListItem secondaryAction={<>
                    <Button variant="contained" color="primary"  className="notification-action" disabled>
                      Accept
                    </Button>
                    <IconButton edge="end" aria-label="delete" color="error"  disabled>
                      <DeleteIcon />
                    </IconButton>
                  </>}>
                <ListItemText primary={<Typography className="text-muted">
                      {notification.message}
                    </Typography>} secondary={<Typography className="notification-detail">
                      {notification.timestamp ? notification.timestamp.toLocaleString() : "No timestamp available"}
                    </Typography>} />
              </ListItem>
              <Divider className="divider-compact" />
            </React.Fragment>)}
        </List> : <Typography className="text-muted">No notifications</Typography>}
    </Box>
  </Popover>
</Box>


            </li>
            <li>
              <LinkRouter to="/login" className="link-plain">
                <Button variant="outlined" color="primary" className="nav-button">
                  Back to login
                </Button>
              </LinkRouter>
            </li>
            <li>
              <Avatar src={profilePicture} alt="Profile Picture" className="avatar-small" />
            </li>
          </ul>
        </nav>
      </div>

      <Container component="main" maxWidth="xl" className="dashboard-container">
        <BackendNotice />
        <Grid container justifyContent="center" spacing={4} className="dashboard-grid">
          <Grid item xs={12} md={3} className="dashboard-sidebar">
            <Card className="panel">
              <CardContent>
                <Typography component="h2" variant="h5" className="heading-spaced">
                  Profile Details
                </Typography>
                <Box component="form" onSubmit={event => event.preventDefault()} noValidate>
                  <Typography variant="subtitle1" className="field-label">
                    Username
                  </Typography>

                  <TextField margin="normal" required fullWidth id="username" name="username" autoComplete="username"  InputLabelProps={{
                  shrink: true
                }}

                className="field-muted"  disabled/>
                  <FormControlLabel control={<Switch checked={isAvailable}   disabled/>} label="Availability Status" className="availability-label" />
                  <Button type="submit" fullWidth variant="contained" color="primary"
                className="availability-submit" disabled>
                    {"Update Profile"}
                  </Button>
                </Box>
                <Divider className="divider-standard" />
                <Box className="profile-summary">
                  <Avatar src={profilePicture} alt="Profile Picture" className="avatar-large" />
                  <input type="file"  id="upload-file" multiple className="hidden-input"  disabled/>
                  <label htmlFor="upload-file">
                    <Button variant="outlined" color="primary" fullWidth component="span" className="button-spaced" disabled>
                      Choose Profile Picture
                    </Button>
                  </label>
                  <Button variant="contained" color="primary" fullWidth
                className="profile-upload" disabled>
                    {"Upload Profile Picture"}
                  </Button>
                </Box>
                <Divider className="divider-offset" />
                <Box className="space-top-large">
                  <Typography component="h2" variant="h6" className="heading-spaced">
                    Messages
                  </Typography>
                  <List>
                    {contactedClients.map((client, index) => <ListItem key={index} secondaryAction={<IconButton edge="end" aria-label="delete"  disabled>
                            <DeleteIcon />
                          </IconButton>}>
                        <ListItemButton onClick={() => handleContactClick(client)}>
                          <ListItemAvatar>
                            <Avatar src={client.profilePicture} alt={client.username} />
                          </ListItemAvatar>
                          <ListItemText primary={client.username} />
                        </ListItemButton>
                      </ListItem>)}
                  </List>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8} className="dashboard-main">
            <Card className="panel">
              <CardContent className="position-relative">
                {viewMode === "contactDetails" && selectedContact ? <>
                    <Button variant="outlined" color="primary" onClick={handleBackClick} className="album-close">
                      Back
                    </Button>
                    <Typography component="h2" variant="h5" className="heading-spaced">
                      Client Information
                    </Typography>

                    <Typography variant="body1" className="album-heading">
  <span className="text-label">Name: </span>{selectedContact.username}
  <br />
  <span className="text-label">Email: </span>{selectedContact.email}
</Typography>

                    <Divider className="divider-roomy"></Divider>
                    <Typography component="h2" variant="h5" className="heading-spaced">
                      Images for Client
                    </Typography>
                    <Box className="space-top">
                      <input type="file" accept="image/*"  id="add-images" multiple className="hidden-input"  disabled/>
                      <label htmlFor="add-images">
                        <Button variant="outlined" color="primary" component="span" className="album-action" disabled>
                          Add Images
                        </Button>
                      </label>
                      <Button variant="outlined" color="primary"   className="album-action-loading" disabled>
                        {buttonText}
                      </Button>
                      <Button variant="outlined" color="error"

                  className="album-action-loading" disabled>
                        {removeButtonText}
                      </Button>
                      <Button variant="contained" color="primary"
                  className="album-action-last" disabled>
                        {sendButtonText}
                      </Button>
                    </Box>

                    <Box className="upload-preview">
                      <Grid container spacing={2}>
                        {previewUrls.map((url, index) => <Grid item xs={3} key={index}>
                            {" "}
                            {/* Each image takes up 3 out of 12 columns (4 images per row) */}
                            <Box component="img" src={url} alt={`Preview ${index + 1}`} className="image-preview" />
                          </Grid>)}
                        {/* Display already uploaded images */}
                        {uploadedImages.length === 0 ? <Grid item xs={12}>
                            <Typography variant="body2" color="textSecondary" className="text-center">
                              No images uploaded.
                            </Typography>
                          </Grid> : uploadedImages.map((image, index) => <Grid item xs={3} key={index + previewUrls.length}>
                              {" "}
                              {/* Offset index for unique keys */}
                              <Box className="image-square">
                                <img src={image.url} alt={`Uploaded Image ${index + 1}`} className="image-cover" />
                              </Box>
                            </Grid>)}
                      </Grid>
                    </Box>

                    <Divider className="divider-standard"></Divider>

                    {/* New Section for Client's Selected Images */}
                    <Box className="space-top-large">
                      <Typography component="h2" variant="h5" className="heading-spaced">
                        Selected Images by Client
                      </Typography>

                      <Box className="selected-gallery">
                        <Grid container spacing={2}>
                          {clientSelectedImages.length > 0 ? clientSelectedImages.map((image, index) => <Grid item xs={3} key={index}>
                                <Box className="image-square">
                                  <img src={image.url}
                          alt={`Client Selected Image ${index + 1}`} className="image-cover" />
                                </Box>
                              </Grid>) : <Grid item xs={12}>
                              <Typography variant="body2" color="textSecondary" className="text-center">
                                No images selected by the client.
                              </Typography>
                            </Grid>}
                        </Grid>
                      </Box>

                      {/* Remove All Images Button */}
                      {clientSelectedImages.length > 0 && <Button variant="contained" color="error"  className="album-delete" disabled>
                          Remove All Images
                        </Button>}
                    </Box>
                  </> : <>
                    <Box>
                      {/* Short Description */}
                      <Box mb={2}>
                        <Typography component="h2" variant="h5" className="heading-spaced">
                          Description
                        </Typography>
                        <Typography variant="subtitle1" className="field-label">
                          Short Description
                        </Typography>
                        <TextField margin="normal" required fullWidth id="shortDescription" name="shortDescription" autoComplete="short-description"  InputLabelProps={{
                      shrink: true
                    }} className="field-muted"  disabled/>
                      </Box>

                      {/* Detailed Description */}
                      <Box mb={2}>
                        <Typography variant="subtitle1" className="field-label">
                          Detailed Description
                        </Typography>
                        <TextField margin="normal" required fullWidth id="detailedDescription" name="detailedDescription" autoComplete="detailed-description" multiline rows={14}  InputLabelProps={{
                      shrink: true
                    }} className="field-muted"  disabled/>
                      </Box>

                      {/* Price Details */}
                      <Box mb={2}>
                        <Typography variant="subtitle1" className="field-label">
                          Price Details
                        </Typography>
                        <TextField margin="normal" fullWidth id="price" name="price" autoComplete="price"  InputLabelProps={{
                      shrink: true
                    }} className="field-muted-compact"  disabled/>
                      </Box>

                      <Button type="submit" variant="contained" color="primary"

                  className="album-send" disabled>
                        {"Save Changes"}
                      </Button>
                    </Box>
                    
                    <Divider className="divider-standard" />
                    {/* Portfolio Showcase Section */}
                    <Box className="surface-rounded">
  <Typography component="h2" variant="h5" className="section-heading">
    Portfolio Showcase
  </Typography>
  <Box className="divider-bottom">
    <input type="file" accept="image/*"  id="upload-images" multiple className="hidden-input"  disabled/>
    <label htmlFor="upload-images">
      <Button variant="outlined" color="primary" component="span" className="album-upload" disabled>
        Add Images
      </Button>
    </label>
    <Button variant="contained" color="primary"   className="album-select" disabled>
      Upload Images
    </Button>
  </Box>
  <Grid container spacing={2} className="album-gallery">
    {portfolioImages.length > 0 && portfolioImages.slice(1).map((imgURL, index) => <Grid item xs={6} sm={3} key={index}>
          <Box className="album-image-frame">
            <img src={imgURL} alt={`Portfolio ${index}`} onClick={() => handleOpenDialog(imgURL)} className="album-image" />
            <IconButton  className="album-image-delete" disabled>
              <DeleteIcon />
            </IconButton>
          </Box>
        </Grid>)}
  </Grid>
</Box>

                  </>}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            View Image
            <IconButton edge="end" color="inherit" onClick={handleCloseDialog} aria-label="close" className="dialog-close">
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {viewImage && <Box className="flex-center">
                <img src={viewImage} alt="View" className="image-fluid" />
              </Box>}
          </DialogContent>
          <DialogActions></DialogActions>
        </Dialog>
      </Container>
      <Footer />
    </>;
}
export default PhotographerDashboard;
