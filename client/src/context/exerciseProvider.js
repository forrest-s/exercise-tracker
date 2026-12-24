import React, { useState } from 'react'
import axios from 'axios'
import userAxios from '../api'

export const ExerciseContext = React.createContext()

// exercise categories and their ids in the wger api
export const categoryIds = {
    abs: 10,
    arms: 8,
    back: 12,
    calves: 14,
    chest: 11,
    legs: 9,
    shoulders: 13
}
const ENGLISH = 2

export default function ExerciseProvider(props){
    const [userExercises, setUserExercises] = useState([])
    // exercises from wger by category, loaded when a category is first picked
    const [catalog, setCatalog] = useState({})
    const [newWorkoutExercises, setNewWorkoutExercises] = useState([])
    // add new exercise to db
    function postNewExercise(exerciseObj) {
        userAxios.post('/api/exercise', exerciseObj)
            .then(res => {
                getAllExercises()
                setNewWorkoutExercises(prevState => [...prevState, res.data])
            })
            .catch(err => console.log(err))
    }
    // get all exercises posted by user
    function getAllExercises() {
        userAxios.get('/api/exercise')
            .then(res => setUserExercises(res.data))
            .catch(err => console.log(err))
    }
    // get the exercises for a category from the wger api
    const loadCategory = async (title) => {
        if (catalog[title]) return
        const exercises = []
        let url = `https://wger.de/api/v2/exerciseinfo/?category=${categoryIds[title]}&limit=300`
        while (url) {
            const { data } = await axios.get(url)
            data.results.forEach(each => {
                const english = each.translations.find(translation => translation.language === ENGLISH)
                if (english) exercises.push({ uuid: each.uuid, name: english.name, description: english.description })
            })
            url = data.next
        }
        exercises.sort((a, b) => a.name.localeCompare(b.name))
        setCatalog(prevState => ({ ...prevState, [title]: exercises }))
    }

    return (
        <ExerciseContext.Provider
          value={{
              userExercises,
              catalog,
              loadCategory,
              postNewExercise,
              getAllExercises,
              setNewWorkoutExercises,
              newWorkoutExercises
        }}>
            { props.children }
        </ExerciseContext.Provider>
    )
}
