import React, { useState } from 'react'
import userAxios from '../api'

export const ProfileContext = React.createContext()

export default function ProfileProvider(props) {
    const [userWorkouts, setUserWorkouts] = useState([])
    const [allUserExercises, setAllUserExercises] = useState([])
    const [sortUserWorkouts, setSortUserWorkouts] = useState([])
    // sort user workouts
    function handleUserWorkoutsSort(event) {
        const { value } = event.target
        if (value === 'most-exercises') {
            setSortUserWorkouts(prevState => [...userWorkouts].sort((a, b) => {return b.exercises.length - a.exercises.length}))
        } else if (value === 'least-exercises') {
            setSortUserWorkouts(prevState => [...userWorkouts].sort((a, b) => {return a.exercises.length - b.exercises.length}))
        } else if (value === 'shared') {
            setSortUserWorkouts(prevState => userWorkouts.filter(each => each.shared.isShared))
        } else if (value === 'private') {
            setSortUserWorkouts(prevState => userWorkouts.filter(each => !each.shared.isShared))
        } 
    }
    // get a specific workout
    const getWorkout = async (workoutId) => {
        const workout = await userAxios.get(`/api/workout/${workoutId}`)
        return { ...workout.data, date: workout.data.date.slice(0, 10) }
    }
    // delete a workout
    function deleteWorkout(workoutId) {
        return userAxios.delete(`/api/workout/${workoutId}`)
            .then(res => {
                const others = prevState => prevState.filter(each => each._id !== res.data._id)
                setUserWorkouts(others)
                setSortUserWorkouts(others)
            })
    }
    // get both workouts and exercises
    const getWorkoutsExercises = async () => {
        try {
            const [exercises, workouts] = await Promise.all([
                userAxios.get('/api/exercise'),
                userAxios.get('/api/workout')
            ])
            setAllUserExercises(exercises.data)
            setUserWorkouts(workouts.data.map(each => ({ ...each, date: each.date.slice(0, 10) })))
        }
        catch(err) {
            console.error(err)
        }
    }
    // post a new workout
    function postNewWorkout(workoutObj) {
        userAxios.post('/api/workout', workoutObj)
            .then(res => {
                // setUserWorkouts(prevState => [...prevState, res.data])
                getWorkoutsExercises()
            })
            .catch(err => console.log(err))
    }
    return (
        <ProfileContext.Provider 
            value={{
                sortUserWorkouts,
                handleUserWorkoutsSort,
                getWorkout,
                getWorkoutsExercises,
                postNewWorkout,
                allUserExercises,
                userWorkouts,
                deleteWorkout
        }}>
            {props.children}
        </ProfileContext.Provider>
    )
}