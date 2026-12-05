# Precalculus 2e, Section 7.5: Solving Trigonometric Equations

Chapter 7: Trigonometric Identities and Equations

In this section, you will:
- Solve linear trigonometric equations in sine and cosine.
- Solve equations involving a single trigonometric function.
- Solve trigonometric equations using a calculator.
- Solve trigonometric equations that are quadratic in form.
- Solve trigonometric equations using fundamental identities.
- Solve trigonometric equations with multiple angles.
- Solve right triangle problems.

[Figure: Egyptian pyramids standing near a modern city. (credit: Oisin Mulvihill) Photo of the Egyptian pyramids near a modern city.]

Thales of Miletus (circa 625–547 BC) is known as the founder of geometry. The legend is that he calculated the height of the Great Pyramid of Giza in Egypt using the theory of similar triangles, which he developed by measuring the shadow of his staff. Based on proportions, this theory has applications in a number of areas, including fractal geometry, engineering, and architecture. Often, the angle of elevation and the angle of depression are found using similar triangles.

In earlier sections of this chapter, we looked at trigonometric identities. Identities are true for all values in the domain of the variable. In this section, we begin our study of trigonometric equations to study real-world scenarios such as the finding the dimensions of the pyramids.

## Solving Linear Trigonometric Equations in Sine and Cosine

Trigonometric equations are, as the name implies, equations that involve trigonometric functions. Similar in many ways to solving polynomial equations or rational equations, only specific values of the variable will be solutions, if there are solutions at all. Often we will solve a trigonometric equation over a specified interval. However, just as often, we will be asked to find all possible solutions, and as trigonometric functions are periodic, solutions are repeated within each period. In other words, trigonometric equations may have an infinite number of solutions. Additionally, like rational equations, the domain of the function must be considered before we assume that any solution is valid. The period of both the sine function and the cosine function is 2π. In other words, every 2π units, the y-values repeat. If we need to find all possible solutions, then we must add 2πk, where k is an integer, to the initial solution. Recall the rule that gives the format for stating all possible solutions for a function where the period is 2π:

    sin θ = sin(θ ± 2kπ)

There are similar rules for indicating all possible solutions for the other trigonometric functions. Solving trigonometric equations requires the same techniques as solving algebraic equations. We read the equation from left to right, horizontally, like a sentence. We look for known patterns, factor, find common denominators, and substitute certain expressions with a variable to make solving a more straightforward process. However, with trigonometric equations, we also have the advantage of using the identities we developed in the previous sections.

**Example 1.**

*Problem:*

Find all possible exact solutions for the equation cos θ = 1/2.

*Solution:*

From the unit circle, we know that

    cos θ = 1/2; θ = π/3,5π/3

These are the solutions in the interval [0,2π]. All possible solutions are given by

    π/3 ± 2kπ and 5π/3 ± 2kπ

where k is an integer.

**Example 2.**

*Problem:*

Find all possible exact solutions for the equation sin t = 1/2.

*Solution:*

Solving for all possible values of t means that solutions include angles beyond the period of 2π. From the figure, we can see that the solutions are π/6 and 5π/6. But the problem is asking for all possible values that solve the equation. Therefore, the answer is

    π/6 ± 2πk and 5π/6 ± 2πk

where k is an integer.

**How To:**

Given a trigonometric equation, solve using algebra.

1. Look for a pattern that suggests an algebraic property, such as the difference of squares or a factoring opportunity.
2. Substitute the trigonometric expression with a single variable, such as x or u.
3. Solve the equation the same way an algebraic equation would be solved.
4. Substitute the trigonometric expression back in for the variable in the resulting expressions.
5. Solve for the angle.

**Example 3.**

*Problem:*

Solve the equation exactly: 2 cos θ − 3 = − 5,0 ≤ θ < 2π.

*Solution:*

Use algebraic techniques to solve the equation.

    2 cos θ − 3 = − 5; 2 cos θ = − 2; cos θ = − 1; θ = π

**Try It:**

*Problem:*

Solve exactly the following linear equation on the interval [0,2π): 2 sin x + 1 = 0.

*Solution:*

x = 7π/6,11π/6

## Solving Equations Involving a Single Trigonometric Function

When we are given equations that involve only one of the six trigonometric functions, their solutions involve using algebraic techniques and the unit circle (see the figure). We need to make several considerations when the equation involves trigonometric functions other than sine and cosine. Problems involving the reciprocals of the primary trigonometric functions need to be viewed from an algebraic perspective. In other words, we will write the reciprocal function, and solve for the angles using the function. Also, an equation involving the tangent function is slightly different from one containing a sine or cosine function. First, as we know, the period of tangent is π, not 2π. Further, the domain of tangent is all real numbers with the exception of odd integer multiples of π/2, unless, of course, a problem places its own restrictions on the domain.

**Example 4.**

*Problem:*

Solve the problem exactly: 2 sin^2θ − 1 = 0,0 ≤ θ < 2π.

*Solution:*

As this problem is not easily factored, we will solve using the square root property. First, we use algebra to isolate sinθ. Then we will find the angles.

    2 sin^2θ − 1 = 0; 2 sin^2θ = 1; sin^2θ = 1/2; sqrt(sin^2θ) = ± sqrt(1/2); sin θ = ± 1/sqrt(2) = ± sqrt(2)/2; θ = π/4,3π/4,5π/4,7π/4

**Example 5.**

*Problem:*

Solve the following equation exactly: csc θ = − 2,0 ≤ θ < 4π.

*Solution:*

We want all values of θ for which csc θ = − 2 over the interval 0 ≤ θ < 4π.

    csc θ = − 2; 1/(sin θ) = − 2; sin θ = − 1/2; θ = 7π/6,11π/6,19π/6,23π/6

As sin θ = − 1/2, notice that all four solutions are in the third and fourth quadrants.

**Example 6.**

*Problem:*

Solve the equation exactly: tan(θ − π/2) = 1,0 ≤ θ < 2π.

*Solution:*

Recall that the tangent function has a period of π. On the interval [0,π), and at the angle of π/4, the tangent has a value of 1. However, the angle we want is (θ − π/2). Thus, if tan(π/4) = 1, then

    θ − π/2 = π/4; θ = 3π/4 ± kπ

Over the interval [0,2π), we have two solutions:

    3π/4 and 3π/4 + π = 7π/4

**Try It:**

*Problem:*

Find all solutions for tan x = sqrt(3).

*Solution:*

π/3 ± πk

**Example 7.**

*Problem:*

Identify all exact solutions to the equation 2(tan x + 3) = 5 + tan x,0 ≤ x < 2π.

*Solution:*

We can solve this equation using only algebra. Isolate the expression tan x on the left side of the equals sign.

    2(tanx) + 2(3) = 5 + tanx; 2tan x + 6 = 5 + tan x; 2tanx − tanx = 5 − 6; tanx = − 1

There are two angles on the unit circle that have a tangent value of −1:θ = 3π/4 and θ = 7π/4.

## Solve Trigonometric Equations Using a Calculator

Not all functions can be solved exactly using only the unit circle. When we must solve an equation involving an angle other than one of the special angles, we will need to use a calculator. Make sure it is set to the proper mode, either degrees or radians, depending on the criteria of the given problem.

**Example 8.**

*Problem:*

Use a calculator to solve the equation sin θ = 0.8, where θ is in radians.

*Solution:*

Make sure mode is set to radians. To find θ, use the inverse sine function. On most calculators, you will need to push the 2ND button and then the SIN button to bring up the sin^(− 1) function. What is shown on the screen is sin^(− 1)(. The calculator is ready for the input within the parentheses. For this problem, we enter sin^(− 1)(0.8), and press ENTER. Thus, to four decimals places,

    sin^(− 1)(0.8) ≈ 0.9273

The solution is

    0.9273 ± 2πk

The angle measurement in degrees is

    θ ≈ 53.1^∘; θ ≈ 180^∘ − 53.1^∘; ≈ 126.9^∘

Note that a calculator will only return an angle in quadrants I or IV for the sine function, since that is the range of the inverse sine. The other angle is obtained by using π − θ.

**Example 9.**

*Problem:*

Use a calculator to solve the equation sec θ = −4, giving your answer in radians.

*Solution:*

We can begin with some algebra.

    sec θ = − 4; 1/(cos θ) = − 4; cos θ = − 1/4

Check that the MODE is in radians. Now use the inverse cosine function.

    cos^(− 1)(− 1/4) ≈ 1.8235; θ ≈ 1.8235 + 2πk

Since π/2 ≈ 1.57 and π ≈ 3.14, 1.8235 is between these two numbers, thus θ ≈ 1 .8235 is in quadrant II. Cosine is also negative in quadrant III. Note that a calculator will only return an angle in quadrants I or II for the cosine function, since that is the range of the inverse cosine. See the figure.

[Figure: Graph of angles theta =approx 1.8235, theta prime =approx pi - 1.8235 = approx 1.3181, and then theta prime = pi + 1.3181 = approx 4.4597]

So, we also need to find the measure of the angle in quadrant III. In quadrant III, the reference angle is θ' ≈ π − 1 .8235 ≈ 1 .3181 . The other solution in quadrant III is π + 1 .3181 ≈ 4 .4597 .

The solutions are 1.8235 ± 2πk and 4.4597 ± 2πk.

**Try It:**

*Problem:*

Solve cos θ = − 0.2.

*Solution:*

θ ≈ 1.7722 ± 2πk and θ ≈ 4.5110 ± 2πk

## Solving Trigonometric Equations in Quadratic Form

Solving a quadratic equation may be more complicated, but once again, we can use algebra as we would for any quadratic equation. Look at the pattern of the equation. Is there more than one trigonometric function in the equation, or is there only one? Which trigonometric function is squared? If there is only one function represented and one of the terms is squared, think about the standard form of a quadratic. Replace the trigonometric function with a variable such as x or u. If substitution makes the equation look like a quadratic equation, then we can use the same methods for solving quadratics to solve the trigonometric equations.

**Example 10.**

*Problem:*

Solve the equation exactly: cos^2θ + 3 cos θ − 1 = 0,0 ≤ θ < 2π.

*Solution:*

We begin by using substitution and replacing cos θ with x. It is not necessary to use substitution, but it may make the problem easier to solve visually. Let cos θ = x. We have

    x^2 + 3x − 1 = 0

The equation cannot be factored, so we will use the quadratic formula x = (− b ± sqrt(b^2 − 4ac))/2a.

    x = (− 3 ± sqrt((3)^2 − 4(1)(− 1)))/2; = (− 3 ± sqrt(13))/2

Replace x with cos θ, and solve. Thus,

    cos θ = (− 3 ± sqrt(13))/2; θ = cos^(− 1)((− 3 + sqrt(13))/2)

Note that only the + sign is used. This is because we get an error when we solve θ = cos^(− 1)((− 3 − sqrt(13))/2) on a calculator, since the domain of the inverse cosine function is [ − 1,1]. However, there is a second solution:

    cos^(− 1)((− 3 + sqrt(13))/2); ≈ 1.26

This terminal side of the angle lies in quadrant I. Since cosine is also positive in quadrant IV, the second solution is

    2π − cos^(− 1)((− 3 + sqrt(13))/2); ≈ 5.02

**Example 11.**

*Problem:*

Solve the equation exactly: 2 sin^2θ − 5 sin θ + 3 = 0,0 ≤ θ ≤ 2π.

*Solution:*

Using grouping, this quadratic can be factored. Either make the real substitution, sin θ = u, or imagine it, as we factor:

    2 sin^2θ − 5 sin θ + 3 = 0; (2 sin θ − 3)(sin θ − 1) = 0

Now set each factor equal to zero.

    2 sin θ − 3 = 0; 2 sin θ = 3; sin θ = 3/2; sin θ − 1 = 0; sin θ = 1

Next solve for θ:sin θ ≠ 3/2, as the range of the sine function is [−1,1]. However, sin θ = 1, giving the solution π/2.

Make sure to check all solutions on the given domain as some factors have no solution.

**Try It:**

*Problem:*

Solve sin^2θ = 2 cos θ + 2,0 ≤ θ ≤ 2π. [Hint: Make a substitution to express the equation only in terms of cosine.]

*Solution:*

cos θ = − 1, θ = π

**Example 12.**

*Problem:*

Solve exactly:

    2 sin^2θ + sin θ = 0;0 ≤ θ < 2π

*Solution:*

This problem should appear familiar as it is similar to a quadratic. Let sin θ = x. The equation becomes 2x^2 + x = 0. We begin by factoring:

    2x^2 + x = 0; x(2x + 1) = 0

Set each factor equal to zero.

    x = 0; (2x + 1) = 0; x = − 1/2

Then, substitute back into the equation the original expression sinθ for x. Thus,

    sin θ = 0; θ = 0,π; sin θ = − 1/2; θ = 7π/6,11π/6

The solutions within the domain 0 ≤ θ < 2π are 0,π,7π/6,11π/6.

If we prefer not to substitute, we can solve the equation by following the same pattern of factoring and setting each factor equal to zero.

    2 sin^2θ + sin θ = 0; sin θ(2sin θ + 1) = 0; sin θ = 0; θ = 0,π; 2 sin θ + 1 = 0; 2sin θ = − 1; sin θ = − 1/2; θ = 7π/6,11π/6

We can see the solutions on the graph in the figure. On the interval 0 ≤ θ < 2π, the graph crosses the x-axis four times, at the solutions noted. Notice that trigonometric equations that are in quadratic form can yield up to four solutions instead of the expected two that are found with quadratic equations. In this example, each solution (angle) corresponding to a positive sine value will yield two angles that would result in that value.

[Figure: Graph of 2*(sin(theta))^2 + sin(theta) from 0 to 2pi. Zeros are at 0, pi, 7pi/6, and 11pi/6.]

We can verify the solutions on the unit circle in the figure as well.

**Example 13.**

*Problem:*

Solve the equation quadratic in form exactly: 2 sin^2θ − 3sin θ + 1 = 0,0 ≤ θ < 2π.

*Solution:*

We can factor using grouping. Solution values of θ can be found on the unit circle:

    (2 sin θ − 1)(sin θ − 1) = 0; 2 sin θ − 1 = 0; sin θ = 1/2; θ = π/6,5π/6; sin θ = 1; θ = π/2

**Try It:**

*Problem:*

Solve the quadratic equation 2 cos^2θ + cos θ = 0.

*Solution:*

π/2,2π/3,4π/3,3π/2

## Solving Trigonometric Equations Using Fundamental Identities

While algebra can be used to solve a number of trigonometric equations, we can also use the fundamental identities because they make solving equations simpler. Remember that the techniques we use for solving are not the same as those for verifying identities. The basic rules of algebra apply here, as opposed to rewriting one side of the identity to match the other side. In the next example, we use two identities to simplify the equation.

**Example 14.**

*Problem:*

Use identities to solve exactly the trigonometric equation over the interval 0 ≤ x < 2π.

    cos x cos(2x) + sin x sin(2x) = sqrt(3)/2

*Solution:*

Notice that the left side of the equation is the difference formula for cosine.

    cos x cos(2x) + sin x sin(2x) = sqrt(3)/2; cos(x − 2x) = sqrt(3)/2 Difference formula for cosine; cos(−x) = sqrt(3)/2 Use the negative angle identity .; cos x = sqrt(3)/2

From the unit circle in the figure, we see that cos x = sqrt(3)/2 when x = π/6,11π/6.

**Example 15.**

*Problem:*

Solve the equation exactly using a double-angle formula: cos(2 θ) = cos θ.

*Solution:*

We have three choices of expressions to substitute for the double-angle of cosine. As it is simpler to solve for one trigonometric function at a time, we will choose the double-angle identity involving only cosine:

    cos(2θ) = cos θ; 2cos^2θ − 1 = cos θ; 2 cos^2θ − cos θ − 1 = 0; (2 cos θ + 1)(cos θ − 1) = 0; 2cos θ + 1 = 0; cos θ = − 1/2; cos θ − 1 = 0; cos θ = 1

So, if cos θ = − 1/2, then θ = 2π/3 ± 2πk and θ = 4π/3 ± 2πk; if cos θ = 1, then θ = 0 ± 2πk.

**Example 16.**

*Problem:*

Solve the equation exactly using an identity: 3 cos θ + 3 = 2 sin^2θ,0 ≤ θ < 2π.

*Solution:*

If we rewrite the right side, we can write the equation in terms of cosine:

    3 cos θ + 3 = 2 sin^2θ; 3 cos θ + 3 = 2(1 − cos ^2θ); 3 cos θ + 3 = 2 − 2cos^2θ; 2 cos^2θ + 3 cos θ + 1 = 0; (2 cos θ + 1)(cos θ + 1) = 0; 2 cos θ + 1 = 0; cos θ = − 1/2; θ = 2π/3,4π/3; cos θ + 1 = 0; cos θ = − 1; θ = π

Our solutions are 2π/3,4π/3,π.

## Solving Trigonometric Equations with Multiple Angles

Sometimes it is not possible to solve a trigonometric equation with identities that have a multiple angle, such as sin(2x) or cos(3x). When confronted with these equations, recall that y = sin(2x) is a horizontal compression by a factor of 2 of the function y = sin x. On an interval of 2π, we can graph two periods of y = sin(2x), as opposed to one cycle of y = sin x. This compression of the graph leads us to believe there may be twice as many x-intercepts or solutions to sin(2x) = 0 compared to sin x = 0. This information will help us solve the equation.

**Example 17.**

*Problem:*

Solve exactly: cos(2x) = 1/2 on [0,2π).

*Solution:*

We can see that this equation is the standard equation with a multiple of an angle. If cos(α) = 1/2, we know α is in quadrants I and IV. While θ = cos^(− 1)1/2 will only yield solutions in quadrants I and II, we recognize that the solutions to the equation cos θ = 1/2 will be in quadrants I and IV.

Therefore, the possible angles are θ = π/3 and θ = 5π/3. So, 2x = π/3 or 2x = 5π/3, which means that x = π/6 or x = 5π/6. Does this make sense? Yes, because cos(2(π/6)) = cos(π/3) = 1/2.

Are there any other possible answers? Let us return to our first step.

In quadrant I, 2x = π/3, so x = π/6 as noted. Let us revolve around the circle again:

    2x = π/3 + 2π; = π/3 + 6π/3; = 7π/3

so x = 7π/6.

One more rotation yields

    2x = π/3 + 4π; = π/3 + 12π/3; = 13π/3

x = 13π/6 > 2π, so this value for x is larger than 2π, so it is not a solution on [0,2π).

In quadrant IV, 2x = 5π/3, so x = 5π/6 as noted. Let us revolve around the circle again:

    2x = 5π/3 + 2π; = 5π/3 + 6π/3; = 11π/3

so x = 11π/6.

One more rotation yields

    2x = 5π/3 + 4π; = 5π/3 + 12π/3; = 17π/3

x = 17π/6 > 2π, so this value for x is larger than 2π, so it is not a solution on [0,2π).

Our solutions are π/6,5π/6,7π/6, and 11π/6. Note that whenever we solve a problem in the form of sin(nx) = c, we must go around the unit circle n times.

## Solving Right Triangle Problems

We can now use all of the methods we have learned to solve problems that involve applying the properties of right triangles and the Pythagorean Theorem. We begin with the familiar Pythagorean Theorem, a^2 + b^2 = c^2, and model an equation to fit a situation.

**Example 18.**

*Problem:*

Use the Pythagorean Theorem, and the properties of right triangles to model an equation that fits the problem.

One of the cables that anchors the center of the London Eye Ferris wheel to the ground must be replaced. The center of the Ferris wheel is 69.5 meters above the ground, and the second anchor on the ground is 23 meters from the base of the Ferris wheel. Approximately how long is the cable, and what is the angle of elevation (from ground up to the center of the Ferris wheel)? See the figure.

[Figure: Basic diagram of a ferris wheel (circle) and its support cables (form a right triangle). One cable runs from the center of the circle to the ground (outside the circle), is perpendicular to the ground, and has length 69.5. Another cable of unknown length (the hypotenuse) runs from the center of the circle to the ground 23 feet away from the other cable at an angle of theta degrees with the ground. So, in closing, there is a right triangle with base 23, height 69.5, hypotenuse unknown, and angle between base and hypotenuse of theta degrees.]

*Solution:*

Using the information given, we can draw a right triangle. We can find the length of the cable with the Pythagorean Theorem.

    a^2 + b^2 = c^2; (23)^2 + (69.5)^2 ≈ 5359; sqrt(5359) ≈ 73.2 m

The angle of elevation is θ, formed by the second anchor on the ground and the cable reaching to the center of the wheel. We can use the tangent function to find its measure. Round to two decimal places.

    tan θ = 69.5/23; tan^(− 1)(69.5/23) ≈ 1.2522; ≈ 71.69^∘

The angle of elevation is approximately 71.7^∘, and the length of the cable is 73.2 meters.

**Example 19.**

*Problem:*

OSHA safety regulations require that the base of a ladder be placed 1 foot from the wall for every 4 feet of ladder length. Find the angle that a ladder of any length forms with the ground and the height at which the ladder touches the wall.

*Solution:*

For any length of ladder, the base needs to be a distance from the wall equal to one fourth of the ladder’s length. Equivalently, if the base of the ladder is “a” feet from the wall, the length of the ladder will be 4a feet. See the figure.

[Figure: Diagram of a right triangle with base length a, height length b, hypotenuse length 4a. Opposite the height is an angle of theta degrees, and opposite the hypotenuse is an angle of 90 degrees.]

The side adjacent to θ is a and the hypotenuse is 4a. Thus,

    cos θ = a/4a = 1/4; cos^(− 1)(1/4) ≈ 75.5^∘

The elevation of the ladder forms an angle of 75.5^∘ with the ground. The height at which the ladder touches the wall can be found using the Pythagorean Theorem:

    a^2 + b^2 = (4a)^2; b^2 = (4a)^2 − a^2; b^2 = 16a^2 − a^2; b^2 = 15a^2; b = sqrt(15)a

Thus, the ladder touches the wall at sqrt(15)a feet from the ground.

## Key Concepts

- When solving linear trigonometric equations, we can use algebraic techniques just as we do solving algebraic equations. Look for patterns, like the difference of squares, quadratic form, or an expression that lends itself well to substitution. See , , and .
- Equations involving a single trigonometric function can be solved or verified using the unit circle. See , , and , and .
- We can also solve trigonometric equations using a graphing calculator. See and .
- Many equations appear quadratic in form. We can use substitution to make the equation appear simpler, and then use the same techniques we use solving an algebraic quadratic: factoring, the quadratic formula, etc. See , , , and .
- We can also use the identities to solve trigonometric equation. See , , and .
- We can use substitution to solve a multiple-angle trigonometric equation, which is a compression of a standard trigonometric function. We will need to take the compression into account and verify that we have found all solutions on the given interval. See .
- Real-world scenarios can be modeled and solved using the Pythagorean Theorem and trigonometric functions. See .
