# Sync WordPress Installation

A WordPress installation with custom plugins and themes for the Sync project.

## Directory Structure

- **v1/** — Complete WordPress installation (v1 version)
- **v2/** — WordPress wp-content directory (v2 version)

## Quick Start

### Prerequisites

- **PHP** 5.6 or higher
- **Web server** (Apache with mod_rewrite or Nginx)
- **MySQL/MariaDB** database server

### Setup Instructions

1. **Database Setup**
   - Create a new MySQL/MariaDB database:
     ```sql
     CREATE DATABASE wordpress;
     ```
   - Note your database credentials (username, password, host)

2. **Configure WordPress**
   - The `v1/wp-config.php` file has been created with default settings
   - Update the database credentials in `v1/wp-config.php`:
     ```php
     define('DB_NAME', 'wordpress');      // Your database name
     define('DB_USER', 'root');           // Your database user
     define('DB_PASSWORD', '');           // Your database password
     define('DB_HOST', 'localhost');      // Your database host
     ```

3. **Web Server Configuration**
   - Point your web server document root to the `v1/` directory
   - Ensure mod_rewrite is enabled (for Apache)
   - The `.htaccess` file in `v1/` handles URL rewriting

4. **Access the Site**
   - Navigate to your configured domain or `http://localhost`
   - Complete the WordPress installation if needed
   - Access the admin panel at `/wp-admin`

## Project Structure

### Plugins (v1/wp-content/plugins/)
Custom plugins for the Sync project including:
- BuddyPress integration
- Help article synchronization
- Custom search functionality
- And more...

### Themes (v1/wp-content/themes/)
Custom themes for the Sync project

### Uploads (v1/wp-content/uploads/)
User-uploaded media files

## Development Notes

- **WP_DEBUG** is set to `false` by default. Set to `true` for development.
- Security keys in `wp-config.php` should be updated with unique values from https://api.wordpress.org/secret-key/1.1/salt/
- Check `v1/php_errors.log` for any PHP errors

## Support

For issues or questions about the WordPress setup, refer to the official WordPress documentation at https://wordpress.org/support/
