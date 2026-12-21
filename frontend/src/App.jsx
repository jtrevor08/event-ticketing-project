import {useState} from "react";

// useState is a React Hook.
// It allows us to store information that can change on the page.
// For example: search text, selected event and ticket quantity.

import { useState } from "react";

// This imports the CSS file that controls how our website looks.
import "./App.css";


// A function component is a reusable piece of our React application.
// App is the main component that displays our Tritix website.

function App() {

  // STATE 1: Search
  // search stores whatever the user types in the search box.
  // setSearch updates that value when the user types.

  const [search, setSearch] = useState("");


  // STATE 2: Selected event
  // When someone clicks Get Tickets, we store the event they selected.
  // null means no event has been selected yet.

  const [selectedEvent, setSelectedEvent] = useState(null);


  // STATE 3: Selected ticket type
  // This stores whether the user selected Early Bird, Regular, VIP or VVIP.

  const [selectedTicket, setSelectedTicket] = useState("");


  // STATE 4: Ticket quantity
  // We start with one ticket.
  // setQuantity allows the user to change the number of tickets.

  const [quantity, setQuantity] = useState(1);


  // SAMPLE EVENT DATA
  // For now, we are writing sample events directly in our code.
  // Later, our backend will fetch real events from PostgreSQL.
  //
  // Each event has its own details and ticket types.
  // Each ticket type has a name, price and capacity.

  const events = [

    {
      id: 1,
      title: "Nairobi Music Festival",
      category: "Music",
      date: "25 January 2027",
      time: "6:00 PM",
      venue: "KICC, Nairobi",

      image:
        "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600",

      ticketTypes: [

        {
          name: "Early Bird",
          price: 500,
          capacity: 100
        },

        {
          name: "Regular",
          price: 1000,
          capacity: 200
        },

        {
          name: "VIP",
          price: 2500,
          capacity: 50
        },

        {
          name: "VVIP",
          price: 5000,
          capacity: 20
        }

      ]
    },


    {
      id: 2,
      title: "Tech Innovation Summit",
      category: "Technology",
      date: "30 January 2027",
      time: "9:00 AM",
      venue: "Sarit Centre, Nairobi",

      image:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600",

      ticketTypes: [

        {
          name: "Early Bird",
          price: 1000,
          capacity: 50
        },

        {
          name: "Regular",
          price: 2000,
          capacity: 100
        },

        {
          name: "VIP",
          price: 3500,
          capacity: 30
        }

      ]
    },


    {
      id: 3,
      title: "Afro Beats Night",
      category: "Entertainment",
      date: "5 February 2027",
      time: "7:00 PM",
      venue: "The Alchemist, Nairobi",

      image:
        "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600",

      ticketTypes: [

        {
          name: "Regular",
          price: 1000,
          capacity: 150
        },

        {
          name: "VIP",
          price: 3000,
          capacity: 50
        }

      ]
    }

  ];


  // SEARCH FUNCTIONALITY
  //
  // filter() goes through our events and returns only events
  // that match what the user has typed.
  //
  // toLowerCase() makes the search case-insensitive.
  // This means MUSIC and music will give the same results.

  const filteredEvents = events.filter((event) =>

    event.title.toLowerCase().includes(search.toLowerCase()) ||

    event.category.toLowerCase().includes(search.toLowerCase())

  );


  // FIND THE SELECTED TICKET
  //
  // find() searches through the selected event's ticket types.
  // It looks for the ticket whose name matches selectedTicket.
  //
  // If no event or ticket has been selected, currentTicket is undefined.

  const currentTicket = selectedEvent?.ticketTypes.find(

    (ticket) => ticket.name === selectedTicket

  );


  // CALCULATE TOTAL PRICE
  //
  // Ticket price multiplied by the number of tickets.
  // If there is no selected ticket, the total is zero.

  const totalPrice = currentTicket

    ? currentTicket.price * quantity

    : 0;


  // OPEN EVENT FUNCTION
  //
  // This function runs when someone clicks Get Tickets.
  // It stores the selected event and resets the previous selections.

  function openEvent(event) {

    setSelectedEvent(event);

    setSelectedTicket("");

    setQuantity(1);

  }


  // CLOSE EVENT FUNCTION
  //
  // When the user clicks the X button, we clear the selected event.
  // This makes the ticket selection window disappear.

  function closeEvent() {

    setSelectedEvent(null);

    setSelectedTicket("");

    setQuantity(1);

  }


  // BOOKING FUNCTION
  //
  // This checks whether the user has selected a ticket.
  // It also checks the requested quantity.
  //
  // For now, alert() displays a message.
  // Later, we will replace this with actual booking and M-Pesa payment.

  function handleBooking() {

    if (!selectedTicket) {

      alert("Please select a ticket type.");

      return;

    }


    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > currentTicket.capacity
    ) {

      alert("Invalid ticket quantity.");

      return;

    }


    alert(

      `You selected ${quantity} ${selectedTicket} ticket(s).
      Total: KSh ${totalPrice.toLocaleString()}.
      Payment integration coming soon!`

    );

  }



  // JSX STARTS HERE
  //
  // JSX allows us to write HTML-like code inside JavaScript.
  // React uses this to display our website in the browser.

  return (

    <div className="app">


      {/* NAVIGATION BAR */}

      {/* This is the top menu of our website. */}

      <nav className="navbar">

        <h2 className="logo">

          Tritix<span>.</span>

        </h2>


        {/* These links take users to different parts of the page. */}

        <div className="nav-links">

          <a href="#home">Home</a>

          <a href="#events">Explore Events</a>

          <a href="#footer">About</a>

        </div>


        {/* These buttons will later connect to our login and signup pages. */}

        <div className="nav-buttons">

          <button className="login-btn">

            Log In

          </button>

          <button className="signup-btn">

            Sign Up

          </button>

        </div>

      </nav>



      {/* HERO SECTION */}

      {/* This is the large introductory section visitors see first. */}

      <section className="hero" id="home">

        <div className="hero-content">

          <p className="tagline">

            YOUR NEXT EXPERIENCE STARTS HERE

          </p>


          <h1>

            Discover Events.

            <br />

            Create Memories.

          </h1>


          <p className="hero-description">

            Find exciting events around you, book your tickets
            and experience unforgettable moments.

          </p>


          {/* Clicking this button takes the visitor to upcoming events. */}

          <a href="#events">

            <button className="explore-btn">

              Explore Events →

            </button>

          </a>

        </div>

      </section>



      {/* UPCOMING EVENTS SECTION */}

      <section className="events-section" id="events">


        <div className="section-heading">

          <div>

            <p className="tagline">

              FIND YOUR NEXT EXPERIENCE

            </p>


            <h2>Upcoming Events</h2>

          </div>

        </div>



        {/* SEARCH BOX */}

        {/* value connects the input to our search state.
            onChange runs whenever the user types.
            e.target.value gets the actual text entered. */}

        <div className="search-box">

          <input

            type="text"

            placeholder="Search events or categories..."

            value={search}

            onChange={(e) => setSearch(e.target.value)}

          />


          <button>Search</button>

        </div>



        {/* EVENT CARDS */}

        {/* map() loops through our filtered events.
            It creates one event card for every event.
            key helps React identify each event card. */}

        <div className="events-grid">


          {filteredEvents.length > 0 ? (

            filteredEvents.map((event) => (

              <div className="event-card" key={event.id}>


                {/* Event image */}

                <img

                  src={event.image}

                  alt={event.title}

                />


                <div className="event-info">


                  {/* Event category */}

                  <span className="category">

                    {event.category}

                  </span>


                  {/* Event title */}

                  <h3>{event.title}</h3>


                  {/* Event information */}

                  <p>📅 {event.date}</p>

                  <p>🕒 {event.time}</p>

                  <p>📍 {event.venue}</p>



                  <div className="event-bottom">


                    {/* Display the cheapest ticket price.
                        Math.min() finds the smallest ticket price. */}

                    <h4>

                      From KSh {

                        Math.min(

                          ...event.ticketTypes.map(

                            (ticket) => ticket.price

                          )

                        ).toLocaleString()

                      }

                    </h4>



                    {/* Clicking this opens the ticket selection window. */}

                    <button

                      onClick={() => openEvent(event)}

                    >

                      Get Tickets

                    </button>


                  </div>

                </div>

              </div>

            ))

          ) : (

            // This message appears when the search has no matches.

            <p>No events found.</p>

          )}

        </div>

      </section>



      {/* TICKET SELECTION WINDOW */}

      {/* selectedEvent is initially null.
          Once an event is selected, this window appears.
          This is called conditional rendering in React. */}

      {selectedEvent && (

        <div className="modal-overlay">


          <div className="ticket-modal">


            {/* Close button */}

            <button

              className="close-btn"

              onClick={closeEvent}

            >

              ✕

            </button>



            {/* Display the event the user selected. */}

            <h2>{selectedEvent.title}</h2>

            <p>📅 {selectedEvent.date}</p>

            <p>📍 {selectedEvent.venue}</p>



            <h3>Select Your Ticket Type</h3>



            {/* TICKET TYPES */}

            {/* We use map() again to display all ticket types
                belonging to the selected event. */}

            <div className="ticket-options">


              {selectedEvent.ticketTypes.map((ticket) => (


                <div

                  key={ticket.name}

                  // The selected class is added when a ticket is clicked.
                  // This allows our CSS to highlight the chosen ticket.

                  className={`ticket-option ${
                    selectedTicket === ticket.name
                      ? "selected"
                      : ""
                  }`}


                  // Clicking a ticket stores its name in state.

                  onClick={() => {

                    setSelectedTicket(ticket.name);

                    setQuantity(1);

                  }}

                >


                  <div>

                    <h4>{ticket.name}</h4>

                    <p>

                      {ticket.capacity} tickets available

                    </p>

                  </div>


                  {/* Display the price of this ticket type. */}

                  <strong>

                    KSh {ticket.price.toLocaleString()}

                  </strong>


                </div>

              ))}

            </div>



            {/* BOOKING DETAILS */}

            {/* This part only appears after a ticket type is selected. */}

            {currentTicket && (

              <div className="booking-details">


                <label>Number of tickets</label>


                {/* The user chooses how many tickets they want.
                    min prevents a quantity below one.
                    max uses the selected ticket's capacity. */}

                <input

                  type="number"

                  min="1"

                  max={currentTicket.capacity}

                  value={quantity}

                  onChange={(e) =>

                    setQuantity(

                      Math.max(

                        1,

                        Math.min(

                          currentTicket.capacity,

                          Number(e.target.value) || 1

                        )

                      )

                    )

                  }

                />


                {/* Display the calculated total price. */}

                <div className="total-price">

                  <span>Total Amount</span>

                  <strong>

                    KSh {totalPrice.toLocaleString()}

                  </strong>

                </div>



                {/* This button runs our booking function. */}

                <button

                  className="payment-btn"

                  onClick={handleBooking}

                >

                  Continue to Payment

                </button>


              </div>

            )}


          </div>

        </div>

      )}



      {/* FOOTER */}

      {/* The footer appears at the bottom of our website. */}

      <footer id="footer">

        <h2>Tritix.</h2>

        <p>

          Your events. Your experiences. Your memories.

        </p>

        <p>

          © 2026 Tritix. All rights reserved.

        </p>

      </footer>


    </div>

  );

}


// EXPORT
// This makes App available to main.jsx.
// main.jsx imports App and renders it in the browser.

export default App;
