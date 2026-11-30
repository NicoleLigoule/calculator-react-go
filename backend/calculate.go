package main

import (
	"errors"
	"math"
)

func calculate(operation string, a, b float64) (float64, error) {
	var result float64
	switch operation {
	case "add":
		result = a + b
	case "subtract":
		result = a - b
	case "multiply":
		result = a * b
	case "power":
		if a == 0 && b < 0 {
			return 0, errors.New("cannot raise zero to a negative exponent")
		}
		result = math.Pow(a, b)
	case "sqrt":
		if a < 0 {
			return 0, errors.New("cannot take the square root of a negative number")
		}
		result = math.Sqrt(a)
	case "percentage":
		result = a / 100
	case "divide":
		if b == 0 {
			return 0, errors.New("cannot divide by zero")
		}
		result = a / b
	default:
		return 0, errors.New("unknown operation")
	}
	if math.IsInf(result, 0) || math.IsNaN(result) {
		return 0, errors.New("result is outside the supported numeric range")
	}
	return result, nil
}
