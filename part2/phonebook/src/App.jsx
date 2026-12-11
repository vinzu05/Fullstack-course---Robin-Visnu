import { useState, useEffect } from 'react'
import personService from './services/persons'
import Notification from './components/Notification'

const Filter = (props) => {
  return (
    <div>
      filter shown with:
      <input
        value={props.search}
        onChange={props.handleSearchChange}
      />
    </div>
  )
}

const PersonForm = (props) => {
  return (
    <form onSubmit={props.addPerson}>
      <div>
        name:
        <input
          value={props.newName}
          onChange={props.handleNameChange}
        />
      </div>
      <div>
        number:
        <input
          value={props.newNumber}
          onChange={props.handleNumberChange}
        />
      </div>
      <div>
        <button type="submit">add</button>
      </div>
    </form>
  )
}

const Persons = (props) => {
  return (
    <div>
      {props.persons
        .filter(person =>
          person.name.toLowerCase().includes(props.search.toLowerCase())
        )
        .map(person =>
          <p key={person.id}>
            {person.name}: {person.number}
            <button onClick={() => props.deletePerson(person)}>
              delete
            </button>
          </p>
        )}
    </div>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState(null)
  const [notificationType, setNotificationType] = useState('success')

  // Fetch contacts from the server
  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
  }, [])

  // Display notifications
  const showNotification = (text, type = 'success') => {
    setMessage(text)
    setNotificationType(type)

    setTimeout(() => {
      setMessage(null)
    }, 5000)
  }

  // Add or update a contact
  const addPerson = (event) => {
    event.preventDefault()

    const existingPerson = persons.find(
      person => person.name === newName
    )

    // Update an existing contact
    if (existingPerson) {
      if (window.confirm(
        `${newName} is already added to phonebook, replace the old number with a new one?`
      )) {
        const updatedPerson = {
          ...existingPerson,
          number: newNumber
        }

        personService
          .update(existingPerson.id, updatedPerson)
          .then(returnedPerson => {
            setPersons(persons.map(person =>
              person.id === existingPerson.id
                ? returnedPerson
                : person
            ))

            setNewName('')
            setNewNumber('')
            showNotification(`Updated ${returnedPerson.name}'s number`)
          })
          .catch(error => {
            if (error.response?.status === 404) {
              showNotification(
                `Information of ${existingPerson.name} has already been removed from the server`,
                'error'
              )

              setPersons(persons.filter(
                person => person.id !== existingPerson.id
              ))
            } else {
              showNotification(
                error.response?.data?.error || 'Failed to update phone number',
                'error'
              )
            }
          })
      }

      return
    }

    // Create a new contact
    const personObject = {
      name: newName,
      number: newNumber
    }

    personService
      .create(personObject)
      .then(returnedPerson => {
        setPersons(persons.concat(returnedPerson))
        setNewName('')
        setNewNumber('')
        showNotification(`Added ${returnedPerson.name}`)
      })
      .catch(error => {
        showNotification(
          error.response?.data?.error || 'Failed to add contact',
          'error'
        )
      })
  }

  // Delete a contact
  const deletePerson = (person) => {
    if (window.confirm(`Delete ${person.name}?`)) {
      personService
        .remove(person.id)
        .then(() => {
          setPersons(persons.filter(p => p.id !== person.id))
        })
    }
  }

  return (
    <div>
      <h2>Phonebook</h2>

      <Notification
        message={message}
        type={notificationType}
      />

      <Filter
        search={search}
        handleSearchChange={(event) => setSearch(event.target.value)}
      />

      <h3>add a new</h3>

      <PersonForm
        addPerson={addPerson}
        newName={newName}
        handleNameChange={(event) => setNewName(event.target.value)}
        newNumber={newNumber}
        handleNumberChange={(event) => setNewNumber(event.target.value)}
      />

      <h2>Numbers</h2>

      <Persons
        persons={persons}
        search={search}
        deletePerson={deletePerson}
      />
    </div>
  )
}

export default App