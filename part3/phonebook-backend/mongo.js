const mongoose = require('mongoose')

if (process.argv.length < 3) {
  console.log('give password as argument')
  process.exit(1)
}

const password = encodeURIComponent(process.argv[2])

const url = `mongodb+srv://robinvisn05_db_user:${password}@cluster0.aq1oxeq.mongodb.net/phonebook?retryWrites=true&w=majority`

mongoose.set('strictQuery', false)

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

const main = async () => {
  await mongoose.connect(url, { family: 4 })

  if (process.argv.length === 3) {
    const persons = await Person.find({})

    console.log('phonebook:')

    persons.forEach(person => {
      console.log(`${person.name} ${person.number}`)
    })
  } else if (process.argv.length === 5) {
    const person = new Person({
      name: process.argv[3],
      number: process.argv[4],
    })

    await person.save()

    console.log(`added ${person.name} number ${person.number} to phonebook`)
  } else {
    console.log('give both name and number')
  }
}

main()
  .catch(error => console.log(error.message))
  .finally(() => mongoose.connection.close())