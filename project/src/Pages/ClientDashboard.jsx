import BackendNotice from "../components/BackendNotice";
import React, { useState } from "react";

import { TextField, Button, Container, Avatar, Typography, Box, Grid, Card, CardContent, IconButton, List, ListItem, ListItemAvatar, ListItemText, ListItemButton, Dialog, DialogTitle, DialogContent, DialogActions, Popover, Checkbox, Divider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";

import NotificationsIcon from "@mui/icons-material/Notifications";
import { Link as LinkRouter } from "react-router-dom";
import logo from "../Assets/Logo2.png";
import Footer from "../components/Footer";
function ClientDashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [viewPhotographer, setViewPhotographer] = useState(null);
  const [openImageDialog, setOpenImageDialog] = useState(false);
  const [viewImage, setViewImage] = useState('');
  const [viewMode, setViewMode] = useState('search');
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const open = Boolean(anchorEl);
  const profilePicture = '';
  const notifications = [];
  const contactedPhotographers = [];
  const searchResults = [];
  const sharedImages = [];
  const handleClick = event => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleCloseSearchResults = () => setSearchQuery('');
  const handleViewDetails = photographer => { setViewPhotographer(photographer); setOpenDialog(true); };
  const handleCloseDialog = () => setOpenDialog(false);
  const handleImageClick = image => { setViewImage(image); setOpenImageDialog(true); };
  const handleCloseImageDialog = () => setOpenImageDialog(false);
  const handleContactClick = photographer => { setSelectedContact(photographer); setViewMode('contactDetails'); };
  const handleBack = () => { setViewMode('search'); setSelectedContact(null); };
  const handleImageSelect = image => setSelectedImages(previous => previous.includes(image) ? previous.filter(item => item !== image) : [...previous, image]);

  return <>
      {/*======================================  Navbar section  ======================================*/}
      <div className="nav-section nav-section-bordered">
        <nav className="navbar-dash">
          <div className="logo-head">
            <img src={logo} alt="" className="logo" />
            <div className="logo-text">
              <h2>ShutterShare</h2>
              <p>Future Photography</p>
            </div>
          </div>
          <ul className="dashboard-nav-actions">
            <li>
              <Box className="align-end">
                <IconButton color="primary" onClick={handleClick} aria-label="Notifications">
                  <NotificationsIcon />
                </IconButton>
              </Box>

              <Popover open={open} anchorEl={anchorEl} onClose={handleClose} anchorOrigin={{
              vertical: "bottom",
              horizontal: "right"
            }} transformOrigin={{
              vertical: "top",
              horizontal: "right"
            }} className="notification-popover">
                <Box className="notification-panel">
                  {/* Notifications Title with Icon */}
                  <Box className="notification-heading">
                    <NotificationsIcon className="notification-icon" />
                    <Typography variant="h6" className="text-muted">
                      Notifications
                    </Typography>
                  </Box>

                  {/* Divider after the title */}
                  <Divider className="divider-bottom" />

                  {/* Notification List */}
                  {notifications.length === 0 ? <Typography className="text-muted">
                      No notifications
                    </Typography> : <List>
                      {notifications.map(notification => <React.Fragment key={notification.id}>
                          <ListItem className="flex-center-items">
                            <ListItemText primary={notification.message} secondary={notification.timestamp ? new Date(notification.timestamp.seconds * 1000).toLocaleString() : ""} />
                            <IconButton color="error"  disabled>
                              <DeleteIcon />
                            </IconButton>
                          </ListItem>
                          <Divider className="divider-compact" />
                        </React.Fragment>)}
                    </List>}
                </Box>
              </Popover>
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
  {/* Profile Details Card */}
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
                }} className="field-muted"  disabled/>
        <Button type="submit" fullWidth variant="contained" color="primary"

                className="profile-submit" disabled>
          {"Update Profile"}
        </Button>
      </Box>
      <Divider className="divider-standard" />
      <Box className="profile-summary">
        <Avatar src={profilePicture} alt="Profile Picture" className="avatar-large" />
        <input type="file"  id="upload-file" className="hidden-input"  disabled/>
        <label htmlFor="upload-file">
          <Button variant="outlined" color="primary" component="span" fullWidth className="button-spaced" disabled>
            Choose Profile Picture
          </Button>
        </label>
        <Button variant="contained" color="primary" fullWidth
                className="profile-upload" disabled>
          {"Upload Profile Picture"}
        </Button>
      </Box>
    </CardContent>
  </Card>

  {/* Messages Section Card */}
  <Card className="panel">
  <CardContent>
    <Typography component="h2" variant="h5" className="heading-spaced">
      Contacts
    </Typography>

    <Divider />

    <List>
      {contactedPhotographers.map((photographer, index) => <React.Fragment key={index}>
          <ListItem

                  secondaryAction={<IconButton edge="end" aria-label="delete"  disabled>
                <DeleteIcon />
              </IconButton>} className="list-item-padded">
            <ListItemButton onClick={() => handleContactClick(photographer)} className="full-width">
              <ListItemAvatar>
                <Avatar src={photographer.profilePicture} alt={photographer.username} />
              </ListItemAvatar>
              <ListItemText primary={photographer.username} />
            </ListItemButton>
          </ListItem>

          {/* Divider between each contact except the last one */}
          {index < contactedPhotographers.length - 1 && <Divider />}
        </React.Fragment>)}
    </List>
  </CardContent>
</Card>

</Grid>
          <Grid item xs={12} md={8}>
            {viewMode === "search" && <Card className="panel">
                <CardContent>
                  <Typography component="h2" variant="h5" className="heading-spaced">
                    Search Photographers
                  </Typography>
                  <Box className="form-row">
                    <TextField fullWidth id="search" label="Search by Username" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                    {searchQuery && <IconButton color="secondary" onClick={handleCloseSearchResults}>
                        <CloseIcon />
                      </IconButton>}
                  </Box>
                  
                  <Divider className="divider-wide"></Divider>

                  {/* Displaying search results or message */}
                  <Grid container spacing={2}>
                    {searchResults.length > 0 ? searchResults.map((photographer, index) => <Grid item xs={12} sm={6} md={4} key={index}>
                            <Card className="profile-card">
                              <CardContent>
                                <Avatar src={photographer.profilePicture} alt={photographer.username} className="avatar-medium" />
                                <Typography variant="h6" component="div" className="text-centered-spaced">
                                  {photographer.username}
                                </Typography>
                                <Typography variant="body2" color="textSecondary" className="text-centered-spaced">
                                  {photographer.shortDescription}
                                </Typography>
                                <Typography color="text.secondary" className={"text-center" + " " + (photographer.isAvailable ? "status-available" : "status-unavailable")}>
                                  {photographer.isAvailable ? "Available" : "Not Available"}
                                </Typography>
                                <Button variant="contained" color="primary" fullWidth  className="button-action" disabled>
                                  Contact
                                </Button>
                                <Button variant="outlined" color="primary" fullWidth onClick={() => handleViewDetails(photographer)} className="button-action-compact">
                                  View Details
                                </Button>
                              </CardContent>
                            </Card>
                          </Grid>) : searchQuery && <Grid item xs={12}>
                            <Typography variant="h6" className="empty-message">
                              No matching results found.
                            </Typography>
                          </Grid>}
                  </Grid>
                </CardContent>
              </Card>}

            {viewMode === "contactDetails" && selectedContact && <Card className="panel">
                <CardContent>
                  <Box className="toolbar">
                    <Typography component="h2" variant="h5" className="text-bold">
                      Photographer Information
                    </Typography>
                   
                    <Button variant="outlined" color="primary" onClick={handleBack}>
                      Back
                    </Button>
                    
                  </Box>
                  <Box className="space-top">
                  <Typography component="p" variant="body1" className="text-bold-muted">
      <span className="text-label">Name: </span>
      {selectedContact.username}
      <br />
      <span className="text-label">Email Address: </span>
      {selectedContact.email}
    </Typography>
<Divider className="divider-standard"></Divider>
<Typography component="h2" variant="h5" className="text-bold">
                      Images sent by the Photographer
                    </Typography>
                    <Button variant="contained" color="primary"

                className="selection-submit" disabled>
                      {"Send Selected Images"}
                    </Button>

                    <Grid container spacing={2}>
                      {sharedImages.map((image, index) => <Grid item xs={12} sm={6} md={4} key={index}>
                          <img src={image.url} alt={image.fileName} className="image-rounded" />
                        </Grid>)}
                    </Grid>
                    <Box className={"gallery-scroll" + " " + (sharedImages.length > 0 ? "dashboard-grid" : "space-top-large")}>
                      <Grid container spacing={2}>
                        {sharedImages.length > 0 ? sharedImages.map((url, index) => <Grid item xs={12} sm={6} md={3} key={index} className="position-relative">
                              <Box className="image-square">
                                <img src={url} alt={`Shared Image ${index}`} onClick={() => handleImageClick(url)} className="image-cover-interactive" />
                                <Checkbox checked={selectedImages.includes(url)} onChange={() => handleImageSelect(url)} className="image-checkbox" />
                              </Box>
                            </Grid>) : <Grid item xs={12}>
                            <Typography variant="body2" color="textSecondary" className="text-center">
                              No images shared yet.
                            </Typography>
                          </Grid>}
                      </Grid>
                    </Box>
                  </Box>
                </CardContent>
              </Card>}
          </Grid>
        </Grid>
      </Container>

      <Footer />

      {/* Photographer Viewer Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth PaperProps={{
      sx: {
        borderRadius: "8px"
      }
    }}>
        <DialogTitle>
          Photographer Information
          <IconButton edge="end" color="inherit" onClick={handleCloseDialog} aria-label="close" className="dialog-close">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {viewPhotographer && <>
              <Avatar src={viewPhotographer.profilePicture} alt={viewPhotographer.username} className="avatar-large" />
              <Typography variant="h6" component="div" className="text-centered-spaced">
                {viewPhotographer.username}
              </Typography>
              <Typography variant="body2" color="textSecondary" className="text-centered-spaced">
                {viewPhotographer.shortDescription}
              </Typography>
              <Typography variant="body1" color="textSecondary" align="center" className="space-top">
                {viewPhotographer?.price ? `Price: $${viewPhotographer?.price}` : "Price not available"}
              </Typography>

              {/* Detailed Description Section with Border */}
              <Box className="info-panel">
                <Typography component="h2" variant="h6" className="heading-spaced">
                  Description
                </Typography>
                <Typography variant="body1" color="textPrimary" className="space-top">
  {(viewPhotographer.detailedDescription || "").split("\n").map((line, index) => <span key={index}>
        {line}
        <br />
      </span>)}
</Typography>

              </Box>

              {/* Portfolio Section with Border and Scroll */}
              <Box className="info-panel-spaced">
                <Typography component="h2" variant="h6" className="heading-spaced">
                  Portfolio
                </Typography>
                <Box className="scroll-area">
                  {" "}
                  {/* Set the maximum height and enable scrolling */}
                  <Grid container spacing={2}>
                    {viewPhotographer.portfolioImages && viewPhotographer.portfolioImages.length > 0 ? viewPhotographer.portfolioImages.slice(1).map((image, index) => <Grid item xs={6} sm={3} key={index}>
                            <Box component="img" src={image} alt={`Portfolio Image ${index}`} onClick={() => handleImageClick(image)} className="gallery-thumbnail" />
                          </Grid>) : <Typography className="text-offset">
                        No portfolio images.
                      </Typography>}
                  </Grid>
                </Box>
              </Box>
            </>}
        </DialogContent>
        <Box className="dashboard-banner" />
      </Dialog>

      {/* Image Viewer Dialog */}
      <Dialog open={openImageDialog} onClose={handleCloseImageDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          View Image
          <IconButton edge="end" color="inherit" onClick={handleCloseImageDialog} aria-label="close" className="dialog-close">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {viewImage && <Box className="flex-center">
              <img src={viewImage} alt="Portfolio" className="image-fluid" />
            </Box>}
        </DialogContent>
        <DialogActions></DialogActions>
      </Dialog>
    </>;
}
export default ClientDashboard;
