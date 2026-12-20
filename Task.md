
# version: 0.1.0

- add react router DONE
- add signup/login page DONE
- add long break and short break timers DONE
- add funtionality to automatically set duration of break and study according to total available time user have POSTPOND FOR NOW
- add signout functionality DONE
- add sounds    DONE

to do these tasks, you can follow these steps:

1. Install React Router: Use npm or yarn to install react-router-dom in your project.
2. Create Signup/Login Pages: Create separate components for the signup and login pages. Use forms to capture user input and handle authentication logic.
3. Implement Break Timers: Create components for long break and short break timers. Use state to manage the timer countdown and display the remaining time. You can use setInterval to update the timer every second.
4. Automatic Duration Setting: Create a function that calculates the duration of breaks and study sessions based on the total available time provided by the user. You can use simple arithmetic to divide the total time into study and break intervals.
5. Signout Functionality: Implement a signout function that clears user authentication data (like tokens or session information) and redirects the user to the login page.
6. Add Sounds: Use the HTML5 Audio API or a library like Howler.js to play sounds for notifications when the timer ends or when a break starts. You can trigger these sounds in the timer components when the countdown reaches zero.

decided to use supabase for authentication and database management.
