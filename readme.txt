=== Custom post types for Wordpress – ACPT Lite ===
Contributors: mauretto78
Donate link: https://acpt.io
Tags: custom post type, custom post types, taxonomy, custom fields, meta box
Requires at least: 6.5
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 2.1.7
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Create and manage custom post types, taxonomies and custom fields in seconds, from a clean, developer-friendly interface.

== Description ==

= Features =

ACPT Lite helps you craft your website from inside WordPress. No child themes, no PHP: no coding skills are required.

* Register and manage custom post types in seconds.
* Register taxonomies and associate them with your post types.
* Field groups builder with a drag-and-drop canvas: Text, Textarea, Email, Select and Date fields, for posts, terms, users, comments and media.
* Gutenberg block to display your fields.
* WooCommerce integration: add product data tabs and fields in a few clicks.
* `get_acpt_field()` / `save_acpt_meta_field_value()` PHP functions and shortcodes.

= ACPT PRO =

ACPT Lite is the free version of [ACPT](https://acpt.io). Upgrade to unlock:

* 50+ field types: repeaters, flexible content, relations, media, galleries, maps, and more
* Advanced field options, conditional rendering, validation rules and permissions
* Option pages, forms, custom content tables and dynamic blocks
* Integrations with Elementor, Bricks, Breakdance, Divi, WPML, Polylang, WPGraphQL, SEO plugins and more
* Import/export, REST API and premium support

= Credits =

[mauretto78](https://github.com/mauretto78)

== Installation ==

1. Make sure you are using WordPress 6.5 or later and PHP 7.4 or later.
2. Install and activate the plugin from the 'Plugins' menu in WordPress.
3. Open the ACPT Lite menu and create your first custom post type.

== Frequently Asked Questions ==

= Can I upgrade to ACPT PRO later? =

Yes. Install ACPT PRO: it deactivates ACPT Lite and imports your post types, taxonomies and field groups automatically.

= Where is the documentation? =

See [docs.acpt.io](https://docs.acpt.io).

== Screenshots ==

1. Custom post types list
2. Register new Custom post type
3. Register new Taxonomy
4. Manage meta fields
5. Meta boxes in the post editor
6. Settings panel
7. WooCommerce product data

== Privacy Policy ==
Advanced Custom Post Type Lite uses [Appsero](https://appsero.com) SDK to collect some telemetry data upon user's confirmation. This helps us to troubleshoot problems faster & make product improvements.

Appsero SDK **does not gather any data by default.** The SDK only starts gathering basic telemetry data **when a user allows it via the admin notice**. We collect the data to ensure a great user experience for all our users.

Integrating Appsero SDK **DOES NOT IMMEDIATELY** start gathering data, **without confirmation from users in any case.**

Learn more about how [Appsero collects and uses this data](https://appsero.com/privacy-policy/).

== Changelog ==


= 1.0.0 (2021-11-23) =

* First release

= 1.0.1 (2022-01-03) =

* Sync post types action
* WooCommerce basic integration

= 1.0.2 (2022-01-05) =

* Appsero integration

= 1.0.3 (2022-01-23) =

* WooCommerce product data integration
* UI improvements

= 1.0.4 (2022-02-07) =

* Elementor widget integration
* UI improvements

= 1.0.5 (2022-02-19) =

* Fixed bug PHP for <7.2 compatibily
* Taxonomies synchronization
* Improved CPT synchronization
* UI/UX fixes and improvements

= 1.0.6 (2022-03-01) =

* UI/UX fixes and improvements
* Basic integration with Wordpress Rest API
* Edit the selected CTP step from the view
* Edit the selected Taxonomy step from the view

= 1.0.8 (2022-04-26) =

* UI/UX fixes and improvements
* Backend fix on syncronization
* User meta fields

= 1.0.9 (2022-05-02) =

* PHP8 support
* Added MySQL tables prefix

= 1.0.10 (2022-08-01) =

* Taxonomy edit fix
* Broken classname
* Ajax url fix (subfolder installation fix)
* UI/UX fixes and improvements

= 1.0.11 (2022-08-04) =

* DB collation problem fix

= 1.0.12 (2022-08-22) =

* Security option to keep all ACPT data if the plugin is accidentally deactivated

= 1.0.13 (2022-08-30) =

* Fix deactivation bug (class not found)
* Save element is closed or not in LC
* Sync metadata on change ACPT definitions
* Fixed category import
* Import custom taxonomies
* UI/UX improvements
* Removed external reference to iconify library

= 1.0.14 (2023-02-23) =

* Completely new UI (from PRO version)
* Taxonomy meta
* Backend fixes and improvements (from PRO version)
* Renaming DB tables to avoid conflicts with ACPT PRO

= 1.0.15 (2023-03-01) =

* WooCommerce HotFix

= 1.0.16 (2023-04-18) =

* Revised UI (from PRO version)
* Added meta box label
* Fix publicly_queryable custom post type param (now is TRUE by default)
* Fix DB connection (DB port issue)
* Fix destroy schema on deactivate
* Meta field manager: added a button to link label and value in the option element (from PRO version)

= 1.0.17 (2023-04-24) =

* WordPress admin menu labels
* Fix AbstractModal::hydrateFromArray() method (to fix PHP 8 deprecations)
* Fix `menu_position` bug when registering new custom post types

= 2.0.0 (2024-03-29) =

* Brand-new new UI/UX (from ACPT v2.0.1)
* Reusable meta field groups
* 5 meta fields available
* New Gutenberg block
* Localization in 9 languages
* Back-end fixes and improvements (from ACPT v2.0.1)

= 2.0.1 (2024-03-30) =

* Meta group location fix
* MetaRepository::get() fix
* Assets fix

= 2.0.2 (2024-03-30) =

* Meta fields bulk delete fix

= 2.0.6 (2024-07-05) =

* Improvements and fixes from ACPT v2.0.14

= 2.0.7 (2024-07-12) =

* Added get_acpt_field and get_acpt_meta_field_objects functions

= 2.0.10 (2025-01-30) =

* Improvements and fixes from ACPT v2.0.20

= 2.0.11 (2025-02-10) =

* Assets loading fixed
= 2.1.0 =

Based on ACPT v2.1.7.

* Brand-new drag-and-drop canvas for field groups
* New Tools page, home of the Health check (inspect the installation and repair the database in one click)
* Field names are made unique automatically, no more "Name is already taken" errors
* Saved ACPT blocks always load correctly in the block editor
* Dark mode and accessibility improvements across the admin
* No more conflicts with plugins that bundle other versions of the same PHP libraries
* Back-end and front-end improvements and fixes from ACPT v2.1.7
* Requires WordPress 6.5+ and PHP 7.4+

= 2.1.1 =

Based on ACPT v2.1.9.

* Upgrading to ACPT PRO works again: activating ACPT PRO 2.1.9 or newer while ACPT Lite is active imports your post types, taxonomies and field groups, then deactivates Lite
* The ACPT block is now available in the block editor of post types registered by other plugins and themes (e.g. GeneratePress Elements)
* Back-end improvements and fixes from ACPT v2.1.8 and v2.1.9

= 2.1.2 =

Based on ACPT v2.1.10.

* Renaming a field or a box no longer loses its saved values
* A field group with a negative location rule (e.g. "Post type != Page") no longer shows up on user profiles, term screens or comments
* The field group editor no longer reports unsaved changes right after saving, and the field settings panel always shows the current description
* ACPT Lite's database tables are always InnoDB: existing ones are converted on update, and the Health check repairs any that aren't
* New public PHP functions let other plugins create field groups and save field values in bulk
* Back-end improvements, security and fixes from ACPT v2.1.10

= 2.1.3 =

Based on ACPT v2.1.11.

* The public PHP function that saves field groups (`save_acpt_meta_group_definition()`) now also saves each field's required flag, description and default value
* Two new functions, `acpt_supported_field_types()` and `acpt_supported_field_settings()`, tell other plugins which field types and field settings ACPT Lite can save
* Back-end improvements and fixes from ACPT v2.1.11

= 2.1.4 =

Based on ACPT v2.1.12.

* The date picker shows month and weekday names, the first day of the week and its buttons in your site's language
* Date fields work with date formats containing escaped text, such as "5 de diciembre de 2026"
* The field group editor asks before you leave with unsaved changes, and the collapse arrow of a box sits apart from Delete
* Narrow fields and long field names fit in the field group editor
* Two new public PHP functions, `get_acpt_meta_group_structure()` and `add_acpt_meta_fields()`, let other plugins read a field group's structure and add fields to it
* Back-end improvements and fixes from ACPT v2.1.12

= 2.1.7 =

Based on ACPT v2.1.15.

* Registering a new post type or taxonomy always starts from an empty form, and typing its label no longer clears the other fields
* When a save, a delete or a sync fails, the error message now explains why
* The taxonomy list no longer keeps the old rows after every change with the cache on
* The fields of a WooCommerce product variation are shown once, so what you type is always saved
* With Polylang, a new translation keeps the field values copied from the original post
* Field groups can be saved again on sites that were moved or converted and showed the "Illegal mix of collations" error: the update repairs the ACPT Lite tables
* No more "inlineEditPost is not defined" error on plugin pages under a post type menu
* Back-end improvements and fixes from ACPT v2.1.15

= 2.1.6 =

Based on ACPT v2.1.14.

* The post edit screen loads faster on sites with many post types, and scripts that read the fields of many posts no longer run out of memory
* The Auto slug option starts on for a new field or meta box, so the slug follows the label you type
* Removing the last field of a WooCommerce product data tab no longer deletes the fields of every tab
* The loading spinner turns in place instead of wobbling
* Two new public PHP functions, `find_acpt_meta_group_id()` and `get_acpt_storage_keys_in_use()`, let migration tools spot name and meta key clashes before an import, and `remove_acpt_meta_group()` / `remove_acpt_meta_fields()` can now remove fields without deleting the values another field group shares
* Back-end improvements and fixes from ACPT v2.1.14

= 2.1.5 =

Based on ACPT v2.1.13.

* Faster admin and front-end pages: field groups are now loaded once per request, which makes a big difference with the cache turned off on sites with many field groups
* Renaming a meta box no longer renames the saved values of another box whose name starts the same way
* Error monitors such as WP Umbrella no longer report harmless cache warnings
* Three new public PHP functions, `remove_acpt_meta_group()`, `remove_acpt_meta_fields()` and `restore_acpt_meta_field_storage()`, let migration tools undo an import
* Back-end improvements and fixes from ACPT v2.1.13
