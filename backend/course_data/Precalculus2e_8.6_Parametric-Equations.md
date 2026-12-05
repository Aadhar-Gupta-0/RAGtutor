# Precalculus 2e, Section 8.6: Parametric Equations

Chapter 8: Further Applications of Trigonometry

In this section, you will:
- Parameterize a curve.
- Eliminate the parameter.
- Find a rectangular equation for a curve defined parametrically.
- Find parametric equations for curves defined by rectangular equations.

Consider the path a moon follows as it orbits a planet, which simultaneously rotates around the sun, as seen in the figure. At any moment, the moon is located at a particular spot relative to the planet. But how do we write and solve the equation for the position of the moon when the distance from the planet, the speed of the moon’s orbit around the planet, and the speed of rotation around the sun are all unknowns? We can solve only for one variable at a time.

[Figure: Illustration of a planet's circular orbit around the sun.]

In this section, we will consider sets of equations given by x(t) and y(t) where t is the independent variable of time. We can use these parametric equations in a number of applications when we are looking for not only a particular position but also the direction of the movement. As we trace out successive values of t, the orientation of the curve becomes clear. This is one of the primary advantages of using parametric equations: we are able to trace the movement of an object along a path according to time. We begin this section with a look at the basic components of parametric equations and what it means to parameterize a curve. Then we will learn how to eliminate the parameter, translate the equations of a curve defined parametrically into rectangular equations, and find the parametric equations for curves defined by rectangular equations.

## Parameterizing a Curve

When an object moves along a curve—or curvilinear path—in a given direction and in a given amount of time, the position of the object in the plane is given by the x-coordinate and the y-coordinate. However, both x and y
vary over time and so are functions of time. For this reason, we add another variable, the parameter, upon which both x and y are dependent functions. In the example in the section opener, the parameter is time, t. The x position of the moon at time, t, is represented as the function x(t), and the y position of the moon at time, t, is represented as the function y(t). Together, x(t) and y(t) are called parametric equations, and generate an ordered pair (x(t), y(t)). Parametric equations primarily describe motion and direction.

When we parameterize a curve, we are translating a single equation in two variables, such as x and y, into an equivalent pair of equations in three variables, x,y, and t. One of the reasons we parameterize a curve is because the parametric equations yield more information: specifically, the direction of the object’s motion over time.

When we graph parametric equations, we can observe the individual behaviors of x and of y. There are a number of shapes that cannot be represented in the form y = f(x), meaning that they are not functions. For example, consider the graph of a circle, given as r^2 = x^2 + y^2. Solving for y gives y = ± sqrt(r^2 − x^2), or two equations: y_1 = sqrt(r^2 − x^2) and y_2 = − sqrt(r^2 − x^2). If we graph y_1 and y_2 together, the graph will not pass the vertical line test, as shown in the figure. Thus, the equation for the graph of a circle is not a function.

[Figure: Graph of a circle in the rectangular coordinate system - the vertical line test shows that the circle r^2 = x^2 + y^2 is not a function. The dotted red vertical line intersects the function in two places - it should only intersect in one place to be a function.]

However, if we were to graph each equation on its own, each one would pass the vertical line test and therefore would represent a function. In some instances, the concept of breaking up the equation for a circle into two functions is similar to the concept of creating parametric equations, as we use two functions to produce a non-function. This will become clearer as we move forward.

**Parametric Equations:**

Suppose t is a number on an interval, I. The set of ordered pairs, (x(t),
 y(t)), where x = f(t) and y = g(t), forms a plane curve based on the parameter t. The equations x = f(t) and y = g(t) are the parametric equations.

**Example 1.**

*Problem:*

Parameterize the curve y = x^2 − 1 letting x(t) = t. Graph both equations.

*Solution:*

If x(t) = t, then to find y(t) we replace the variable x with the expression given in x(t). In other words, y(t) = t^2 − 1. Make a table of values similar to the table, and sketch the graph.

t | x(t) | y(t)
− 4 | − 4 | y(− 4) = (− 4)^2 − 1 = 15
− 3 | − 3 | y(− 3) = (− 3)^2 − 1 = 8
− 2 | − 2 | y(− 2) = (− 2)^2 − 1 = 3
− 1 | − 1 | y(− 1) = (− 1)^2 − 1 = 0
0 | 0 | y(0) = (0)^2 − 1 = − 1
1 | 1 | y(1) = (1)^2 − 1 = 0
2 | 2 | y(2) = (2)^2 − 1 = 3
3 | 3 | y(3) = (3)^2 − 1 = 8
4 | 4 | y(4) = (4)^2 − 1 = 15

See the graphs in the figure. It may be helpful to use the TRACE feature of a graphing calculator to see how the points are generated as t increases.

[Figure: (a) Parametric y(t) = t^2 − 1 (b) Rectangular y = x^2 − 1 Graph of a parabola in two forms: a parametric equation and rectangular coordinates. It is the same function, just different ways of writing it.]

The arrows indicate the direction in which the curve is generated. Notice the curve is identical to the curve of y = x^2 − 1.

**Try It:**

*Problem:*

Construct a table of values and plot the parametric equations: x(t) = t − 3, y(t) = 2t + 4; − 1 ≤ t ≤ 2.

*Solution:*

t | x(t) | y(t)
− 1 | − 4 | 2
0 | − 3 | 4
1 | − 2 | 6
2 | − 1 | 8

[Figure: A coordinate plane displays a blue line segment ascending from (-4, 2) to (0, 10). Arrows indicate its direction along grid lines, highlighting its positive slope.]

**Example 2.**

*Problem:*

Find a pair of parametric equations that models the graph of y = 1 − x^2, using the parameter x(t) = t. Plot some points and sketch the graph.

*Solution:*

If x(t) = t and we substitute t for x into the y equation, then y(t) = 1 − t^2. Our pair of parametric equations is

    x(t) = t; y(t) = 1 − t^2

To graph the equations, first we construct a table of values like that in the table. We can choose values around t = 0, from t = − 3 to t = 3. The values in the x(t) column will be the same as those in the t column because x(t) = t. Calculate values for the column y(t).

t | x(t) = t | y(t) = 1 − t^2
− 3 | − 3 | y(− 3) = 1 − (− 3)^2 = − 8
− 2 | − 2 | y(− 2) = 1 − (− 2)^2 = − 3
− 1 | − 1 | y(− 1) = 1 − (− 1)^2 = 0
0 | 0 | y(0) = 1 − 0 = 1
1 | 1 | y(1) = 1 − (1)^2 = 0
2 | 2 | y(2) = 1 − (2)^2 = − 3
3 | 3 | y(3) = 1 − (3)^2 = − 8

The graph of y = 1 − t^2 is a parabola facing downward, as shown in the figure. We have mapped the curve over the interval [−3, 3], shown as a solid line with arrows indicating the orientation of the curve according to t. Orientation refers to the path traced along the curve in terms of increasing values of t. As this parabola is symmetric with respect to the line x = 0, the values of x are reflected across the y-axis.

[Figure: Graph of given downward facing parabola.]

**Try It:**

*Problem:*

Parameterize the curve given by x = y^3 − 2y.

*Solution:*

x(t) = t^3 − 2t; y(t) = t

**Example 3.**

*Problem:*

An object travels at a steady rate along a straight path (−5, 3) to (3, −1) in the same plane in four seconds. The coordinates are measured in meters. Find parametric equations for the position of the object.

*Solution:*

The parametric equations are simple linear expressions, but we need to view this problem in a step-by-step fashion. The x-value of the object starts at −5 meters and goes to 3 meters. This means the distance x has changed by 8 meters in 4 seconds, which is a rate of (8 m)/(4 s), or 2 m / s . We can write the x-coordinate as a linear function with respect to time as x(t) = 2t − 5. In the linear function template y = mx + b,2t = mx and − 5 = b.

Similarly, the y-value of the object starts at 3 and goes to −1, which is a change in the distance y of −4 meters in 4 seconds, which is a rate of (− 4 m)/(4 s), or − 1 m / s . We can also write the y-coordinate as the linear function y(t) = − t + 3. Together, these are the parametric equations for the position of the object, where x
and y
are expressed in meters and t
represents time:

    x(t) = 2t − 5; y(t) = − t + 3

Using these equations, we can build a table of values for t,x, and y (see the table). In this example, we limited values of t to non-negative numbers. In general, any value of t can be used.

t | x(t) = 2t − 5 | y(t) = − t + 3
0 | x = 2(0) − 5 = − 5 | y = − (0) + 3 = 3
1 | x = 2(1) − 5 = − 3 | y = − (1) + 3 = 2
2 | x = 2(2) − 5 = − 1 | y = − (2) + 3 = 1
3 | x = 2(3) − 5 = 1 | y = − (3) + 3 = 0
4 | x = 2(4) − 5 = 3 | y = − (4) + 3 = − 1

From this table, we can create three graphs, as shown in the figure.

[Figure: (a) A graph of x vs. t, representing the horizontal position over time. (b) A graph of y vs. t, representing the vertical position over time. (c) A graph of y vs. x, representing the position of the object in the plane at time t. Three graphs side by side. (A) has the horizontal position over time, (B) has the vertical position over time, and (C) has the position of the object in the plane at time t. See caption for more information.]

Again, we see that, in the figure(c), when the parameter represents time, we can indicate the movement of the object along the path with arrows.

## Eliminating the Parameter

In many cases, we may have a pair of parametric equations but find that it is simpler to draw a curve if the equation involves only two variables, such as x and y. Eliminating the parameter is a method that may make graphing some curves easier. However, if we are concerned with the mapping of the equation according to time, then it will be necessary to indicate the orientation of the curve as well. There are various methods for eliminating the parameter t from a set of parametric equations; not every method works for every type of equation. Here we will review the methods for the most common types of equations.

### Eliminating the Parameter from Polynomial, Exponential, and Logarithmic Equations

For polynomial, exponential, or logarithmic equations expressed as two parametric equations, we choose the equation that is most easily manipulated and solve for t. We substitute the resulting expression for t
into the second equation. This gives one equation in x and y.

**Example 4.**

*Problem:*

Given x(t) = t^2 + 1 and y(t) = 2 + t, eliminate the parameter, and write the parametric equations as a Cartesian equation.

*Solution:*

We will begin with the equation for y because the linear equation is easier to solve for t.

    y = 2 + t; y − 2 = t

Next, substitute y − 2 for t in x(t).

    x = t^2 + 1; x = (y − 2)^2 + 1 Substitute the expression for t into x.; x = y^2 − 4y + 4 + 1; x = y^2 − 4y + 5; x = y^2 − 4y + 5

The Cartesian form is x = y^2 − 4y + 5.

This is an equation for a parabola in which, in rectangular terms, x is dependent on y. From the curve’s vertex at (1,2), the graph sweeps out to the right. See the figure. In this section, we consider sets of equations given by the functions x(t) and y(t), where t is the independent variable of time. Notice, both x and y are functions of time; so in general y is not a function of x.

[Figure: Graph of given sideways (extending to the right) parabola.]

**Try It:**

*Problem:*

Given the equations below, eliminate the parameter and write as a rectangular equation for y as a function of x.

    x(t) = 2t^2 + 6; y(t) = 5 − t

*Solution:*

y = 5 − sqrt(1/2x − 3)

**Example 5.**

*Problem:*

Eliminate the parameter and write as a Cartesian equation: x(t) = e^(− t) and y(t) = 3e^t

*Solution:*

Isolate e^t.

    x = e^(− t); e^t = 1/x

Substitute the expression into y(t).

    y = 3e^t; y = 3(1/x); y = 3/x

The Cartesian form is y = 3/x.

The graph of the parametric equation is shown in the figure(a). The domain is restricted to t > 0. The Cartesian equation, y = 3/x is shown in the figure(b) and has only one restriction on the domain, x ≠ 0.

[Figure: Graph of the parametric equation with domain restricted to t>0, and a graph of that parametric equation in polar coordinates with domain only restricted to x not equal to 0. The Cartesian coordinate version has an extra reflection of the function across the origin in Q 3 (original was just in Q 1).]

**Example 6.**

*Problem:*

Eliminate the parameter and write as a Cartesian equation: x(t) = sqrt(t) + 2 and y(t) = log(t).

*Solution:*

Solve the first equation for t.

    x = sqrt(t) + 2; x − 2 = sqrt(t); (x − 2)^2 = t Square both sides .

Then, substitute the expression for t into the y equation.

    y = log(t); y = log(x − 2)^2

The Cartesian form is y = log(x − 2)^2.

To be sure that the parametric equations are equivalent to the Cartesian equation, check the domains. The parametric equations restrict the domain on x = sqrt(t) + 2 to t > 0; we restrict the domain on x to x > 2. The domain for the parametric equation y = log(t) is restricted to t > 0; we limit the domain on y = log(x − 2)^2 to x > 2.

**Try It:**

*Problem:*

Eliminate the parameter and write as a rectangular equation.

    x(t) = t^2; y(t) = ln t t > 0

*Solution:*

y = lnsqrt(x)

### Eliminating the Parameter from Trigonometric Equations

Eliminating the parameter from trigonometric equations is a straightforward substitution. We can use a few of the familiar trigonometric identities and the Pythagorean Theorem.

First, we use the identities:

    x(t) = acos t; y(t) = bsin t

Solving for cos t and sin t, we have

    x/a = cos t; y/b = sin t

Then, use the Pythagorean Theorem:

    cos^2t + sin^2t = 1

Substituting gives

    cos^2t + sin^2t = (x/a)^2 + (y/b)^2 = 1

**Example 7.**

*Problem:*

Eliminate the parameter from the given pair of trigonometric equations where 0 ≤ t ≤ 2π and sketch the graph.

    x(t) = 4cos t; y(t) = 3sin t

*Solution:*

Solving for cos t and sin t, we have

    x = 4cos t; x/4 = cos t; y = 3sin t; y/3 = sin t

Next, use the Pythagorean identity and make the substitutions.

    cos^2t + sin^2t = 1; (x/4)^2 + (y/3)^2 = 1; (x^2)/16 + (y^2)/9 = 1

The graph for the equation is shown in the figure.

[Figure: Graph of given ellipse centered at (0,0).]

Applying the general equations for conic sections (introduced in Analytic Geometry, we can identify (x^2)/16 + (y^2)/9 = 1 as an ellipse centered at (0,0). Notice that when t = 0 the coordinates are (4,0), and when t = π/2 the coordinates are (0,3). This shows the orientation of the curve with increasing values of t.

**Try It:**

*Problem:*

Eliminate the parameter from the given pair of parametric equations and write as a Cartesian equation: x(t) = 2cos t and y(t) = 3sin t.

*Solution:*

(x^2)/4 + (y^2)/9 = 1

## Finding Cartesian Equations from Curves Defined Parametrically

When we are given a set of parametric equations and need to find an equivalent Cartesian equation, we are essentially “eliminating the parameter.” However, there are various methods we can use to rewrite a set of parametric equations as a Cartesian equation. The simplest method is to set one equation equal to the parameter, such as x(t) = t. In this case, y(t) can be any expression. For example, consider the following pair of equations.

    x(t) = t; y(t) = t^2 − 3

Rewriting this set of parametric equations is a matter of substituting x for t. Thus, the Cartesian equation is y = x^2 − 3.

**Example 8.**

*Problem:*

Use two different methods to find the Cartesian equation equivalent to the given set of parametric equations.

    x(t) = 3t − 2; y(t) = t + 1

*Solution:*

Method 1. First, let’s solve the x equation for t. Then we can substitute the result into the y equation.

    x = 3t − 2; x + 2 = 3t; (x + 2)/3 = t

Now substitute the expression for t into the y equation.

    y = t + 1; y = ((x + 2)/3) + 1; y = x/3 + 2/3 + 1; y = 1/3x + 5/3

Method 2. Solve the y equation for t and substitute this expression in the x equation.

    y = t + 1; y − 1 = t

Make the substitution and then solve for y.

    x = 3(y − 1) − 2; x = 3y − 3 − 2; x = 3y − 5; x + 5 = 3y; (x + 5)/3 = y; y = 1/3x + 5/3

**Try It:**

*Problem:*

Write the given parametric equations as a Cartesian equation: x(t) = t^3 and y(t) = t^6.

*Solution:*

y = x^2

## Finding Parametric Equations for Curves Defined by Rectangular Equations

Although we have just shown that there is only one way to interpret a set of parametric equations as a rectangular equation, there are multiple ways to interpret a rectangular equation as a set of parametric equations. Any strategy we may use to find the parametric equations is valid if it produces equivalency. In other words, if we choose an expression to represent x, and then substitute it into the y equation, and it produces the same graph over the same domain as the rectangular equation, then the set of parametric equations is valid. If the domain becomes restricted in the set of parametric equations, and the function does not allow the same values for x as the domain of the rectangular equation, then the graphs will be different.

**Example 9.**

*Problem:*

Find a set of equivalent parametric equations for y = (x + 3)^2 + 1.

*Solution:*

An obvious choice would be to let x(t) = t. Then y(t) = (t + 3)^2 + 1. But let’s try something more interesting. What if we let x = t + 3? Then we have

    y = (x + 3)^2 + 1; y = ((t + 3) + 3)^2 + 1; y = (t + 6)^2 + 1

The set of parametric equations is

    x(t) = t + 3; y(t) = (t + 6)^2 + 1

See the figure.

[Figure: Graph of parametric and rectangular coordinate versions of the same parabola - they are the same!]

## Key Concepts

- Parameterizing a curve involves translating a rectangular equation in two variables, x and y, into two equations in three variables, x, y, and t. Often, more information is obtained from a set of parametric equations. See , , and .
- Sometimes equations are simpler to graph when written in rectangular form. By eliminating t, an equation in x and y is the result.
- To eliminate t, solve one of the equations for t, and substitute the expression into the second equation. See , , , and .
- Finding the rectangular equation for a curve defined parametrically is basically the same as eliminating the parameter. Solve for t in one of the equations, and substitute the expression into the second equation. See .
- There are an infinite number of ways to choose a set of parametric equations for a curve defined as a rectangular equation.
- Find an expression for x such that the domain of the set of parametric equations remains the same as the original rectangular equation. See .
